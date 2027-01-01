"use strict";
// In memroy database means Save("user-1", {name, age, email})
// Key=userId (String), value={fmane, mname, lname, email, address:{street, city, pin}, contact:{mobile}}
class InMemory {
    _db;
    constructor() {
        this._db = new Map();
    }
    insertUser(data) {
        if (this._db.has(data.id))
            throw new Error("User already exists");
        this._db.set(data.id, data);
        return `User Inserted Successfully : ${JSON.stringify(this._db.get(data.id))})`;
    }
    getUser(id) {
        if (!this._db.has(id))
            throw new Error("User not found");
        return this._db.get(id);
    }
    updateUser(id, data) {
        if (!this._db.has(id))
            throw new Error("User not found");
        this._db.set(id, { ...data, id });
        return "User Updated Successfully";
    }
}
const myDb = new InMemory();
const insertData = myDb.insertUser.bind(myDb);
const data = insertData({
    id: "1",
    fname: "Piyush",
    lname: "Sharma",
    email: "piyush@example.com",
    contact: {
        mobile: 1234,
    },
    address: {
        street: "123 Main St",
        city: "New York",
        pin: 12345,
    },
});
console.log(data);
const user = myDb.getUser("1");
console.log(user);
const updateData = myDb.updateUser("1", {
    fname: "Piyush",
    mname: "Kumar",
    lname: "Sharma",
    email: "piyush.sharma@example.com",
    contact: {
        mobile: 5678,
    },
    address: {
        street: "456 Main St",
        city: "New York",
        pin: 12345,
    },
});
console.log(updateData);
