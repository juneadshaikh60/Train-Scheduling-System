#include "crow_all.h"
#include <iostream>
#include <vector>
#include <string>
#include <queue>
#include <iomanip>
#include <sstream>
#include <algorithm>
#include <cctype>
#include <ctime>
#include "sqlite3.h"

using namespace std;

const int MAX_PLATFORMS = 10;
const string DB_NAME = "railway_system.db";
static int currentNumberOfPlatforms = 5;

// =====================================================
// TRAIN STRUCTURE
// =====================================================

struct Train
{
    int trainNumber;
    string trainName;

    string arrivalTime;
    string departureTime;

    int arrivalMinutes;
    int departureMinutes;

    int priority;

    int platform;

    bool delayed;
};

// =====================================================
// CONFLICT STRUCTURE
// =====================================================

struct ConflictInfo
{
    Train train1;
    Train train2;
    int platform;
    int overlapStart;
    int overlapEnd;
};

// =====================================================
// PRIORITY QUEUE COMPARATOR
// =====================================================

struct ComparePriority
{
    bool operator()(const Train& a, const Train& b)
    {
        if (a.priority == b.priority)
        {
            return a.arrivalMinutes > b.arrivalMinutes;
        }

        return a.priority > b.priority;
    }
};

// =====================================================
// TIME CONVERSION
// =====================================================

bool convertToMinutes(string time, int& minutes)
{
    if (time.length() != 5)
        return false;

    if (time[2] != ':')
        return false;

    if (!isdigit(time[0]) ||
        !isdigit(time[1]) ||
        !isdigit(time[3]) ||
        !isdigit(time[4]))
    {
        return false;
    }

    int hour = stoi(time.substr(0, 2));
    int minute = stoi(time.substr(3, 2));

    if (hour < 0 || hour > 23)
        return false;

    if (minute < 0 || minute > 59)
        return false;

    minutes = hour * 60 + minute;
    return true;
}

// =====================================================
// MINUTES TO TIME
// =====================================================

string minutesToTime(int minutes)
{
    minutes %= (24 * 60);

    if (minutes < 0)
        minutes += 24 * 60;

    int hour = minutes / 60;
    int minute = minutes % 60;

    stringstream ss;
    ss << setfill('0')
       << setw(2)
       << hour
       << ":"
       << setw(2)
       << minute;

    return ss.str();
}

// =====================================================
// FIND TRAIN
// =====================================================

int findTrainIndex(const vector<Train>& trains, int trainNumber)
{
    for (int i = 0; i < (int)trains.size(); i++)
    {
        if (trains[i].trainNumber == trainNumber)
        {
            return i;
        }
    }
    return -1;
}

// =====================================================
// DATABASE INITIALIZATION
// =====================================================

void initDatabase(sqlite3** db)
{
    int rc = sqlite3_open(DB_NAME.c_str(), db);
    if (rc != SQLITE_OK)
    {
        cerr << "Error opening database: " << sqlite3_errmsg(*db) << endl;
        return;
    }

    const char* createTableSQL =
        "CREATE TABLE IF NOT EXISTS trains ("
        "trainNumber INTEGER PRIMARY KEY, "
        "trainName TEXT, "
        "arrivalTime TEXT, "
        "departureTime TEXT, "
        "arrivalMinutes INTEGER, "
        "departureMinutes INTEGER, "
        "priority INTEGER, "
        "platform INTEGER, "
        "delayed INTEGER"
        ");";

    char* errMsg = nullptr;
    rc = sqlite3_exec(*db, createTableSQL, nullptr, nullptr, &errMsg);
    if (rc != SQLITE_OK)
    {
        cerr << "SQL error during database initialization: " << errMsg << endl;
        sqlite3_free(errMsg);
    }
}

// =====================================================
// LOAD DATA FROM SQLITE
// =====================================================

void loadData(vector<Train>& trains, sqlite3* db)
{
    if (!db) return;

    trains.clear();

    const char* sql = "SELECT * FROM trains;";
    sqlite3_stmt* stmt = nullptr;

    if (sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr) != SQLITE_OK)
    {
        cerr << "Failed to prepare SELECT statement: " << sqlite3_errmsg(db) << "\n";
        return;
    }

    while (sqlite3_step(stmt) == SQLITE_ROW)
    {
        Train t;
        t.trainNumber = sqlite3_column_int(stmt, 0);

        const unsigned char* nameText = sqlite3_column_text(stmt, 1);
        t.trainName = nameText ? reinterpret_cast<const char*>(nameText) : "";

        const unsigned char* arrTime = sqlite3_column_text(stmt, 2);
        t.arrivalTime = arrTime ? reinterpret_cast<const char*>(arrTime) : "";

        const unsigned char* depTime = sqlite3_column_text(stmt, 3);
        t.departureTime = depTime ? reinterpret_cast<const char*>(depTime) : "";

        t.arrivalMinutes = sqlite3_column_int(stmt, 4);
        t.departureMinutes = sqlite3_column_int(stmt, 5);
        t.priority = sqlite3_column_int(stmt, 6);
        t.platform = sqlite3_column_int(stmt, 7);
        t.delayed = (sqlite3_column_int(stmt, 8) != 0);

        trains.push_back(t);
    }

    sqlite3_finalize(stmt);
}

// =====================================================
// CORE VALIDATION & MUTATION SERVICES
// =====================================================

bool addTrainService(vector<Train>& trains, const Train& newTrain, sqlite3* db, string& errorMsg)
{
    if (newTrain.trainNumber <= 0)
    {
        errorMsg = "Train number must be a positive integer.";
        return false;
    }

    if (findTrainIndex(trains, newTrain.trainNumber) != -1)
    {
        errorMsg = "Train number already exists.";
        return false;
    }

    if (newTrain.trainName.empty())
    {
        errorMsg = "Train name cannot be empty.";
        return false;
    }

    int arrMin = 0;
    int depMin = 0;

    if (!convertToMinutes(newTrain.arrivalTime, arrMin))
    {
        errorMsg = "Invalid arrival time format. Use HH:MM in 24-hour format.";
        return false;
    }

    if (!convertToMinutes(newTrain.departureTime, depMin))
    {
        errorMsg = "Invalid departure time format. Use HH:MM in 24-hour format.";
        return false;
    }

    if (depMin <= arrMin)
    {
        errorMsg = "Departure time must be strictly after arrival time.";
        return false;
    }

    if (newTrain.priority < 1 || newTrain.priority > 3)
    {
        errorMsg = "Priority must be 1 (High), 2 (Medium), or 3 (Normal).";
        return false;
    }

    Train t = newTrain;
    t.arrivalMinutes = arrMin;
    t.departureMinutes = depMin;
    t.platform = 0;
    t.delayed = false;

    if (db)
    {
        const char* sql =
            "INSERT INTO trains (trainNumber, trainName, arrivalTime, departureTime, "
            "arrivalMinutes, departureMinutes, priority, platform, delayed) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);";

        sqlite3_stmt* stmt = nullptr;
        if (sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr) == SQLITE_OK)
        {
            sqlite3_bind_int(stmt, 1, t.trainNumber);
            sqlite3_bind_text(stmt, 2, t.trainName.c_str(), -1, SQLITE_TRANSIENT);
            sqlite3_bind_text(stmt, 3, t.arrivalTime.c_str(), -1, SQLITE_TRANSIENT);
            sqlite3_bind_text(stmt, 4, t.departureTime.c_str(), -1, SQLITE_TRANSIENT);
            sqlite3_bind_int(stmt, 5, t.arrivalMinutes);
            sqlite3_bind_int(stmt, 6, t.departureMinutes);
            sqlite3_bind_int(stmt, 7, t.priority);
            sqlite3_bind_int(stmt, 8, t.platform);
            sqlite3_bind_int(stmt, 9, t.delayed ? 1 : 0);

            if (sqlite3_step(stmt) != SQLITE_DONE)
            {
                errorMsg = sqlite3_errmsg(db);
                sqlite3_finalize(stmt);
                return false;
            }
            sqlite3_finalize(stmt);
        }
        else
        {
            errorMsg = sqlite3_errmsg(db);
            return false;
        }
    }

    trains.push_back(t);
    return true;
}

bool delayTrainService(vector<Train>& trains, int trainNumber, int delayMinutes, sqlite3* db, string& errorMsg)
{
    if (delayMinutes <= 0)
    {
        errorMsg = "Delay minutes must be greater than 0.";
        return false;
    }

    int index = findTrainIndex(trains, trainNumber);
    if (index == -1)
    {
        errorMsg = "Train not found.";
        return false;
    }

    Train& t = trains[index];
    t.arrivalMinutes += delayMinutes;
    t.departureMinutes += delayMinutes;
    t.arrivalTime = minutesToTime(t.arrivalMinutes);
    t.departureTime = minutesToTime(t.departureMinutes);
    t.delayed = true;

    if (db)
    {
        const char* sql =
            "UPDATE trains SET arrivalTime = ?, departureTime = ?, "
            "arrivalMinutes = ?, departureMinutes = ?, delayed = 1 "
            "WHERE trainNumber = ?;";

        sqlite3_stmt* stmt = nullptr;
        if (sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr) == SQLITE_OK)
        {
            sqlite3_bind_text(stmt, 1, t.arrivalTime.c_str(), -1, SQLITE_TRANSIENT);
            sqlite3_bind_text(stmt, 2, t.departureTime.c_str(), -1, SQLITE_TRANSIENT);
            sqlite3_bind_int(stmt, 3, t.arrivalMinutes);
            sqlite3_bind_int(stmt, 4, t.departureMinutes);
            sqlite3_bind_int(stmt, 5, t.trainNumber);
            sqlite3_step(stmt);
            sqlite3_finalize(stmt);
        }
    }

    return true;
}

bool editTrainService(
    vector<Train>& trains,
    int trainNumber,
    const string& trainName,
    const string& arrivalTime,
    const string& departureTime,
    int priority,
    sqlite3* db,
    string& errorMsg)
{
    int index = findTrainIndex(trains, trainNumber);
    if (index == -1)
    {
        errorMsg = "Train not found.";
        return false;
    }

    if (trainName.empty())
    {
        errorMsg = "Train name cannot be empty.";
        return false;
    }

    int arrMin = 0;
    int depMin = 0;
    if (!convertToMinutes(arrivalTime, arrMin))
    {
        errorMsg = "Invalid arrival time format. Use HH:MM in 24-hour format.";
        return false;
    }
    if (!convertToMinutes(departureTime, depMin))
    {
        errorMsg = "Invalid departure time format. Use HH:MM in 24-hour format.";
        return false;
    }
    if (depMin <= arrMin)
    {
        errorMsg = "Departure time must be strictly after arrival time.";
        return false;
    }
    if (priority < 1 || priority > 3)
    {
        errorMsg = "Priority must be 1 (High), 2 (Medium), or 3 (Normal).";
        return false;
    }

    Train& t = trains[index];
    t.trainName = trainName;
    t.arrivalTime = arrivalTime;
    t.departureTime = departureTime;
    t.arrivalMinutes = arrMin;
    t.departureMinutes = depMin;
    t.priority = priority;

    if (db)
    {
        const char* sql =
            "UPDATE trains SET trainName = ?, arrivalTime = ?, departureTime = ?, "
            "arrivalMinutes = ?, departureMinutes = ?, priority = ? "
            "WHERE trainNumber = ?;";

        sqlite3_stmt* stmt = nullptr;
        if (sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr) == SQLITE_OK)
        {
            sqlite3_bind_text(stmt, 1, t.trainName.c_str(), -1, SQLITE_TRANSIENT);
            sqlite3_bind_text(stmt, 2, t.arrivalTime.c_str(), -1, SQLITE_TRANSIENT);
            sqlite3_bind_text(stmt, 3, t.departureTime.c_str(), -1, SQLITE_TRANSIENT);
            sqlite3_bind_int(stmt, 4, t.arrivalMinutes);
            sqlite3_bind_int(stmt, 5, t.departureMinutes);
            sqlite3_bind_int(stmt, 6, t.priority);
            sqlite3_bind_int(stmt, 7, t.trainNumber);
            sqlite3_step(stmt);
            sqlite3_finalize(stmt);
        }
    }

    return true;
}

bool deleteTrainService(vector<Train>& trains, int trainNumber, sqlite3* db, string& errorMsg)
{
    int index = findTrainIndex(trains, trainNumber);
    if (index == -1)
    {
        errorMsg = "Train not found.";
        return false;
    }

    if (db)
    {
        const char* sql = "DELETE FROM trains WHERE trainNumber = ?;";
        sqlite3_stmt* stmt = nullptr;
        if (sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr) == SQLITE_OK)
        {
            sqlite3_bind_int(stmt, 1, trainNumber);
            sqlite3_step(stmt);
            sqlite3_finalize(stmt);
        }
    }

    trains.erase(trains.begin() + index);
    return true;
}

// =====================================================
// PLATFORM CONFLICT & SCHEDULING ALGORITHM
// =====================================================

bool isPlatformAvailable(
    const vector<Train>& trains,
    int platform,
    int arrival,
    int departure,
    int ignoredTrain)
{
    for (const Train& t : trains)
    {
        if (t.trainNumber == ignoredTrain)
        {
            continue;
        }

        if (t.platform == platform)
        {
            // 10-minute safety buffer: arrival < t.departureMinutes + 10 && departure + 10 > t.arrivalMinutes
            if (arrival < t.departureMinutes + 10 &&
                departure + 10 > t.arrivalMinutes)
            {
                return false;
            }
        }
    }

    return true;
}

void automaticScheduling(
    vector<Train>& trains,
    int numberOfPlatforms,
    queue<int>& waitingQueue)
{
    if (trains.empty())
    {
        return;
    }

    // Clear waiting queue
    while (!waitingQueue.empty())
        waitingQueue.pop();

    // Reset platforms
    for (Train& t : trains)
    {
        t.platform = 0;
    }

    // Priority queue sorted by priority then arrivalMinutes
    priority_queue<Train, vector<Train>, ComparePriority> pq;
    for (const Train& t : trains)
    {
        pq.push(t);
    }

    while (!pq.empty())
    {
        Train current = pq.top();
        pq.pop();

        int index = findTrainIndex(trains, current.trainNumber);
        if (index == -1)
            continue;

        int bestPlatform = -1;
        int minAssigned = 1000000;

        // Load-balancing: assign to the AVAILABLE platform with the FEWEST assigned trains
        for (int platform = 1; platform <= numberOfPlatforms; platform++)
        {
            if (isPlatformAvailable(
                    trains,
                    platform,
                    current.arrivalMinutes,
                    current.departureMinutes,
                    current.trainNumber))
            {
                int assignedCount = 0;
                for (const Train& t : trains)
                {
                    if (t.platform == platform)
                    {
                        assignedCount++;
                    }
                }

                if (assignedCount < minAssigned)
                {
                    minAssigned = assignedCount;
                    bestPlatform = platform;
                }
            }
        }

        if (bestPlatform != -1)
        {
            trains[index].platform = bestPlatform;
        }
        else
        {
            waitingQueue.push(current.trainNumber);
        }
    }
}

void updatePlatformsInDatabase(sqlite3* db, const vector<Train>& trains)
{
    if (!db) return;

    const char* sql = "UPDATE trains SET platform = ? WHERE trainNumber = ?;";
    sqlite3_stmt* stmt = nullptr;
    if (sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr) == SQLITE_OK)
    {
        sqlite3_exec(db, "BEGIN TRANSACTION;", nullptr, nullptr, nullptr);
        for (const Train& t : trains)
        {
            sqlite3_bind_int(stmt, 1, t.platform);
            sqlite3_bind_int(stmt, 2, t.trainNumber);
            sqlite3_step(stmt);
            sqlite3_reset(stmt);
        }
        sqlite3_exec(db, "COMMIT;", nullptr, nullptr, nullptr);
        sqlite3_finalize(stmt);
    }
}

// =====================================================
// CONFLICT DETECTION
// =====================================================

vector<ConflictInfo> detectConflicts(const vector<Train>& trains)
{
    vector<ConflictInfo> conflicts;
    for (size_t i = 0; i < trains.size(); i++)
    {
        if (trains[i].platform <= 0) continue;
        for (size_t j = i + 1; j < trains.size(); j++)
        {
            if (trains[j].platform <= 0) continue;
            if (trains[i].platform == trains[j].platform)
            {
                // Conflict occurs if time overlap occurs within 10-minute safety buffer
                if (trains[i].arrivalMinutes < trains[j].departureMinutes + 10 &&
                    trains[i].departureMinutes + 10 > trains[j].arrivalMinutes)
                {
                    ConflictInfo c;
                    c.train1 = trains[i];
                    c.train2 = trains[j];
                    c.platform = trains[i].platform;
                    c.overlapStart = max(trains[i].arrivalMinutes, trains[j].arrivalMinutes);
                    c.overlapEnd = min(trains[i].departureMinutes, trains[j].departureMinutes);
                    conflicts.push_back(c);
                }
            }
        }
    }
    return conflicts;
}

// =====================================================
// RESCHEDULE TRAIN SERVICE
// =====================================================

bool rescheduleTrainService(
    vector<Train>& trains,
    int trainNumber,
    int numberOfPlatforms,
    sqlite3* db,
    int& oldPlatform,
    int& newPlatform,
    string& errorMsg)
{
    int index = findTrainIndex(trains, trainNumber);
    if (index == -1)
    {
        errorMsg = "Train not found.";
        return false;
    }

    oldPlatform = trains[index].platform;
    trains[index].platform = 0; // Temporarily free up platform

    int bestPlatform = -1;
    int minAssigned = 1000000;

    for (int platform = 1; platform <= numberOfPlatforms; platform++)
    {
        if (isPlatformAvailable(
                trains,
                platform,
                trains[index].arrivalMinutes,
                trains[index].departureMinutes,
                trainNumber))
        {
            int assignedCount = 0;
            for (const Train& t : trains)
            {
                if (t.platform == platform)
                {
                    assignedCount++;
                }
            }

            if (assignedCount < minAssigned)
            {
                minAssigned = assignedCount;
                bestPlatform = platform;
            }
        }
    }

    if (bestPlatform != -1)
    {
        newPlatform = bestPlatform;
    }
    else
    {
        newPlatform = 0;
    }
    trains[index].platform = newPlatform;

    if (db)
    {
        const char* sql = "UPDATE trains SET platform = ? WHERE trainNumber = ?;";
        sqlite3_stmt* stmt = nullptr;
        if (sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr) == SQLITE_OK)
        {
            sqlite3_bind_int(stmt, 1, newPlatform);
            sqlite3_bind_int(stmt, 2, trainNumber);
            sqlite3_step(stmt);
            sqlite3_finalize(stmt);
        }
    }

    return true;
}

// =====================================================
// SYSTEM STATS
// =====================================================

crow::json::wvalue getSystemStats(const vector<Train>& trains, int numberOfPlatforms)
{
    int totalTrains = (int)trains.size();
    int assignedTrains = 0;
    int waitingTrains = 0;
    int delayedTrains = 0;
    int onTimeTrains = 0;

    vector<int> platformCounts(numberOfPlatforms + 1, 0);

    for (const Train& t : trains)
    {
        if (t.delayed)
        {
            delayedTrains++;
        }

        if (t.platform > 0 && t.platform <= numberOfPlatforms)
        {
            assignedTrains++;
            platformCounts[t.platform]++;
            if (!t.delayed)
            {
                onTimeTrains++;
            }
        }
        else
        {
            waitingTrains++;
        }
    }

    double allocationPercentage = (totalTrains > 0)
        ? (static_cast<double>(assignedTrains) * 100.0 / totalTrains)
        : 0.0;

    crow::json::wvalue res;
    res["totalTrains"] = totalTrains;
    res["numberOfPlatforms"] = numberOfPlatforms;
    res["assignedTrains"] = assignedTrains;
    res["waitingTrains"] = waitingTrains;
    res["delayedTrains"] = delayedTrains;
    res["onTimeTrains"] = onTimeTrains;
    res["allocationPercentage"] = allocationPercentage;

    vector<crow::json::wvalue> pList;
    for (int p = 1; p <= numberOfPlatforms; p++)
    {
        crow::json::wvalue pObj;
        pObj["platform"] = p;
        pObj["count"] = platformCounts[p];
        pList.push_back(std::move(pObj));
    }
    res["platformCounts"] = std::move(pList);

    return res;
}

// =====================================================
// JSON SERIALIZER HELPERS
// =====================================================

crow::json::wvalue trainToJson(const Train& t)
{
    crow::json::wvalue json;
    json["trainNumber"] = t.trainNumber;
    json["trainName"] = t.trainName;
    json["arrivalTime"] = t.arrivalTime;
    json["departureTime"] = t.departureTime;
    json["arrivalMinutes"] = t.arrivalMinutes;
    json["departureMinutes"] = t.departureMinutes;
    json["priority"] = t.priority;
    json["platform"] = t.platform;
    json["delayed"] = t.delayed;
    return json;
}

crow::json::wvalue conflictToJson(const ConflictInfo& c)
{
    crow::json::wvalue json;
    json["platform"] = c.platform;
    json["train1Number"] = c.train1.trainNumber;
    json["train1Name"] = c.train1.trainName;
    json["train1Arrival"] = c.train1.arrivalTime;
    json["train1Departure"] = c.train1.departureTime;
    json["train2Number"] = c.train2.trainNumber;
    json["train2Name"] = c.train2.trainName;
    json["train2Arrival"] = c.train2.arrivalTime;
    json["train2Departure"] = c.train2.departureTime;
    json["overlapStart"] = minutesToTime(c.overlapStart);
    json["overlapEnd"] = minutesToTime(c.overlapEnd);
    return json;
}

// =====================================================
// CORS MIDDLEWARE
// =====================================================

struct CORSMiddleware
{
    struct context {};

    void before_handle(crow::request& /*req*/, crow::response& /*res*/, context& /*ctx*/) {}

    void after_handle(crow::request& req, crow::response& res, context& /*ctx*/)
    {
        res.add_header("Access-Control-Allow-Origin", "*");
        res.add_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        res.add_header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
        if (req.method == crow::HTTPMethod::Options)
        {
            res.code = 204;
            res.end();
        }
    }
};

// =====================================================
// MAIN ENTRY POINT (REST API SERVER)
// =====================================================

int main()
{
    sqlite3* db = nullptr;
    initDatabase(&db);

    vector<Train> trains;
    loadData(trains, db);

    queue<int> waitingQueue;

    crow::App<CORSMiddleware> app;

    // CORS preflight handlers
    CROW_ROUTE(app, "/api/<path>")
    .methods("OPTIONS"_method)([](const crow::request&, string) {
        return crow::response(204);
    });

    CROW_ROUTE(app, "/api/trains/<int>")
    .methods("OPTIONS"_method)([](const crow::request&, int) {
        return crow::response(204);
    });

    CROW_ROUTE(app, "/api/trains/<int>/delay")
    .methods("OPTIONS"_method)([](const crow::request&, int) {
        return crow::response(204);
    });

    CROW_ROUTE(app, "/api/trains/<int>/reschedule")
    .methods("OPTIONS"_method)([](const crow::request&, int) {
        return crow::response(204);
    });

    // 0. GET /api/health - Health check endpoint
    CROW_ROUTE(app, "/api/health")
    .methods("GET"_method)([]() {
        crow::json::wvalue res;
        res["status"] = "online";
        res["version"] = "2.0.0";
        return crow::response(200, res);
    });

    // 1. GET /api/trains - Return all trains
    CROW_ROUTE(app, "/api/trains")
    .methods("GET"_method)([&trains]() {
        vector<crow::json::wvalue> list;
        for (const auto& t : trains)
        {
            list.push_back(trainToJson(t));
        }
        crow::json::wvalue res = std::move(list);
        return crow::response(200, res);
    });

    // 2. POST /api/trains - Add a new train with validation
    CROW_ROUTE(app, "/api/trains")
    .methods("POST"_method)([&trains, db](const crow::request& req) {
        auto body = crow::json::load(req.body);
        if (!body)
        {
            crow::json::wvalue err;
            err["error"] = "Invalid JSON body format";
            return crow::response(400, err);
        }

        if (!body.has("trainNumber") || !body.has("trainName") ||
            !body.has("arrivalTime") || !body.has("departureTime") ||
            !body.has("priority"))
        {
            crow::json::wvalue err;
            err["error"] = "Missing required fields: trainNumber, trainName, arrivalTime, departureTime, priority";
            return crow::response(400, err);
        }

        Train t;
        t.trainNumber = body["trainNumber"].i();
        t.trainName = body["trainName"].s();
        t.arrivalTime = body["arrivalTime"].s();
        t.departureTime = body["departureTime"].s();
        t.priority = body["priority"].i();

        string errorMsg;
        if (!addTrainService(trains, t, db, errorMsg))
        {
            crow::json::wvalue err;
            err["error"] = errorMsg;
            return crow::response(400, err);
        }

        int idx = findTrainIndex(trains, t.trainNumber);
        crow::json::wvalue res = (idx != -1) ? trainToJson(trains[idx]) : trainToJson(t);
        return crow::response(201, res);
    });

    // 3. POST /api/schedule - Run automatic scheduling with load balancing
    CROW_ROUTE(app, "/api/schedule")
    .methods("POST"_method)([&trains, db, &waitingQueue](const crow::request& req) {
        int numberOfPlatforms = currentNumberOfPlatforms;

        if (!req.body.empty())
        {
            auto body = crow::json::load(req.body);
            if (body && body.has("numberOfPlatforms"))
            {
                numberOfPlatforms = body["numberOfPlatforms"].i();
                if (numberOfPlatforms < 1) numberOfPlatforms = 1;
                if (numberOfPlatforms > MAX_PLATFORMS) numberOfPlatforms = MAX_PLATFORMS;
                currentNumberOfPlatforms = numberOfPlatforms;
            }
        }

        automaticScheduling(trains, currentNumberOfPlatforms, waitingQueue);
        updatePlatformsInDatabase(db, trains);

        crow::json::wvalue res;
        res["success"] = true;
        res["numberOfPlatforms"] = currentNumberOfPlatforms;

        vector<crow::json::wvalue> assignedList;
        for (const auto& t : trains)
        {
            if (t.platform > 0)
            {
                assignedList.push_back(trainToJson(t));
            }
        }
        res["assignedTrains"] = std::move(assignedList);

        queue<int> tempQueue = waitingQueue;
        vector<crow::json::wvalue> queueList;
        while (!tempQueue.empty())
        {
            int num = tempQueue.front();
            tempQueue.pop();
            int idx = findTrainIndex(trains, num);
            if (idx != -1)
            {
                queueList.push_back(trainToJson(trains[idx]));
            }
            else
            {
                crow::json::wvalue qItem;
                qItem["trainNumber"] = num;
                queueList.push_back(std::move(qItem));
            }
        }
        res["waitingQueue"] = std::move(queueList);

        return crow::response(200, res);
    });

    // 4. PUT /api/trains/<int>/delay - Delay a train by ID
    CROW_ROUTE(app, "/api/trains/<int>")
    .methods("OPTIONS"_method)([](const crow::request&, int) {
        return crow::response(204);
    });

    CROW_ROUTE(app, "/api/trains/<int>/delay")
    .methods("PUT"_method)([&trains, db](const crow::request& req, int trainNumber) {
        auto body = crow::json::load(req.body);
        if (!body || !body.has("delayMinutes"))
        {
            crow::json::wvalue err;
            err["error"] = "Expected JSON body containing 'delayMinutes'";
            return crow::response(400, err);
        }

        int delayMinutes = body["delayMinutes"].i();
        string errorMsg;

        if (!delayTrainService(trains, trainNumber, delayMinutes, db, errorMsg))
        {
            crow::json::wvalue err;
            err["error"] = errorMsg;
            if (errorMsg == "Train not found.")
            {
                return crow::response(404, err);
            }
            return crow::response(400, err);
        }

        int idx = findTrainIndex(trains, trainNumber);
        crow::json::wvalue res;
        res["success"] = true;
        res["message"] = "Train delayed successfully";
        if (idx != -1)
        {
            res["train"] = trainToJson(trains[idx]);
        }
        return crow::response(200, res);
    });

    // 5b. PUT /api/trains/<int> - Edit train details
    CROW_ROUTE(app, "/api/trains/<int>")
    .methods("PUT"_method)([&trains, db](const crow::request& req, int trainNumber) {
        auto body = crow::json::load(req.body);
        if (!body)
        {
            crow::json::wvalue err;
            err["error"] = "Invalid JSON body format";
            return crow::response(400, err);
        }

        int idx = findTrainIndex(trains, trainNumber);
        if (idx == -1)
        {
            crow::json::wvalue err;
            err["error"] = "Train not found.";
            return crow::response(404, err);
        }

        string trainName = body.has("trainName") ? string(body["trainName"].s()) : trains[idx].trainName;
        string arrivalTime = body.has("arrivalTime") ? string(body["arrivalTime"].s()) : trains[idx].arrivalTime;
        string departureTime = body.has("departureTime") ? string(body["departureTime"].s()) : trains[idx].departureTime;
        int priority = body.has("priority") ? (int)body["priority"].i() : trains[idx].priority;

        string errorMsg;
        if (!editTrainService(trains, trainNumber, trainName, arrivalTime, departureTime, priority, db, errorMsg))
        {
            crow::json::wvalue err;
            err["error"] = errorMsg;
            return crow::response(400, err);
        }

        crow::json::wvalue res;
        res["success"] = true;
        res["train"] = trainToJson(trains[idx]);
        return crow::response(200, res);
    });

    // 5c. DELETE /api/trains/<int> - Delete a train
    CROW_ROUTE(app, "/api/trains/<int>")
    .methods("DELETE"_method)([&trains, db](const crow::request&, int trainNumber) {
        string errorMsg;
        if (!deleteTrainService(trains, trainNumber, db, errorMsg))
        {
            crow::json::wvalue err;
            err["error"] = errorMsg;
            return crow::response(404, err);
        }

        crow::json::wvalue res;
        res["success"] = true;
        res["trainNumber"] = trainNumber;
        return crow::response(200, res);
    });

    // 5. PUT /api/trains/<int>/reschedule - Reschedule a train using current platforms
    CROW_ROUTE(app, "/api/trains/<int>/reschedule")
    .methods("PUT"_method)([&trains, db](const crow::request&, int trainNumber) {
        int oldPlatform = 0;
        int newPlatform = 0;
        string errorMsg;

        if (!rescheduleTrainService(trains, trainNumber, currentNumberOfPlatforms, db, oldPlatform, newPlatform, errorMsg))
        {
            crow::json::wvalue err;
            err["error"] = errorMsg;
            if (errorMsg == "Train not found.")
            {
                return crow::response(404, err);
            }
            return crow::response(400, err);
        }

        int idx = findTrainIndex(trains, trainNumber);
        crow::json::wvalue res;
        res["success"] = true;
        res["trainNumber"] = trainNumber;
        res["oldPlatform"] = oldPlatform;
        res["newPlatform"] = newPlatform;
        if (idx != -1)
        {
            res["train"] = trainToJson(trains[idx]);
        }
        return crow::response(200, res);
    });

    // 5b. PUT /api/trains/<int> - Edit train details
    CROW_ROUTE(app, "/api/trains/<int>")
    .methods("PUT"_method)([&trains, db](const crow::request& req, int trainNumber) {
        auto body = crow::json::load(req.body);
        if (!body)
        {
            crow::json::wvalue err;
            err["error"] = "Invalid JSON body format";
            return crow::response(400, err);
        }

        int idx = findTrainIndex(trains, trainNumber);
        if (idx == -1)
        {
            crow::json::wvalue err;
            err["error"] = "Train not found.";
            return crow::response(404, err);
        }

        string trainName = body.has("trainName") ? string(body["trainName"].s()) : trains[idx].trainName;
        string arrivalTime = body.has("arrivalTime") ? string(body["arrivalTime"].s()) : trains[idx].arrivalTime;
        string departureTime = body.has("departureTime") ? string(body["departureTime"].s()) : trains[idx].departureTime;
        int priority = body.has("priority") ? (int)body["priority"].i() : trains[idx].priority;

        string errorMsg;
        if (!editTrainService(trains, trainNumber, trainName, arrivalTime, departureTime, priority, db, errorMsg))
        {
            crow::json::wvalue err;
            err["error"] = errorMsg;
            return crow::response(400, err);
        }

        crow::json::wvalue res;
        res["success"] = true;
        res["train"] = trainToJson(trains[idx]);
        return crow::response(200, res);
    });

    // 5c. DELETE /api/trains/<int> - Delete a train
    CROW_ROUTE(app, "/api/trains/<int>")
    .methods("DELETE"_method)([&trains, db](const crow::request&, int trainNumber) {
        string errorMsg;
        if (!deleteTrainService(trains, trainNumber, db, errorMsg))
        {
            crow::json::wvalue err;
            err["error"] = errorMsg;
            return crow::response(404, err);
        }

        crow::json::wvalue res;
        res["success"] = true;
        res["trainNumber"] = trainNumber;
        return crow::response(200, res);
    });

    // 6. GET /api/conflicts - Detect any platform conflicts
    CROW_ROUTE(app, "/api/conflicts")
    .methods("GET"_method)([&trains]() {
        vector<ConflictInfo> conflicts = detectConflicts(trains);
        vector<crow::json::wvalue> conflictList;
        for (const auto& c : conflicts)
        {
            conflictList.push_back(conflictToJson(c));
        }
        crow::json::wvalue res = std::move(conflictList);
        return crow::response(200, res);
    });

    // 7. GET /api/stats - System statistics for dashboard and charts
    CROW_ROUTE(app, "/api/stats")
    .methods("GET"_method)([&trains]() {
        crow::json::wvalue stats = getSystemStats(trains, currentNumberOfPlatforms);
        return crow::response(200, stats);
    });

    // 8. POST /api/reload - Reload trains fresh from SQLite database
    CROW_ROUTE(app, "/api/reload")
    .methods("POST"_method)([&trains, db, &waitingQueue]() {
        loadData(trains, db);
        while (!waitingQueue.empty())
            waitingQueue.pop();
        for (const auto& t : trains)
        {
            if (t.platform == 0)
            {
                waitingQueue.push(t.trainNumber);
            }
        }

        crow::json::wvalue res;
        res["success"] = true;
        res["message"] = "Data successfully reloaded from database";
        res["totalTrains"] = (int)trains.size();

        vector<crow::json::wvalue> list;
        for (const auto& t : trains)
        {
            list.push_back(trainToJson(t));
        }
        res["trains"] = std::move(list);

        return crow::response(200, res);
    });

    // 9. GET /api/export - Export entire database state as JSON
    CROW_ROUTE(app, "/api/export")
    .methods("GET"_method)([&trains]() {
        time_t now = time(nullptr);
        char timeBuf[64];
        strftime(timeBuf, sizeof(timeBuf), "%Y-%m-%d %H:%M:%S", localtime(&now));

        crow::json::wvalue res;
        res["system"] = "RailFlow Advanced Railway Scheduling System";
        res["version"] = "2.0.0";
        res["exportedAt"] = string(timeBuf);
        res["numberOfPlatforms"] = currentNumberOfPlatforms;
        res["totalTrains"] = (int)trains.size();

        vector<crow::json::wvalue> list;
        for (const auto& t : trains)
        {
            list.push_back(trainToJson(t));
        }
        res["trains"] = std::move(list);

        crow::response response(200, res);
        response.add_header("Content-Disposition", "attachment; filename=\"railway_system_backup.json\"");
        return response;
    });

    cout << "\n=======================================================\n";
    cout << "  RailFlow C++ Crow Server v2.0 running on port 8080\n";
    cout << "=======================================================\n";

    app.port(8080).multithreaded().run();

    if (db)
    {
        sqlite3_close(db);
        db = nullptr;
    }

    return 0;
}
