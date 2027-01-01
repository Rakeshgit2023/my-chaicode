// In memroy database means Save("user-1", {name, age, email})
// Key=userId (String), value={fmane, mname, lname, email, address:{street, city, pin}, contact:{mobile}}

type UserId = string;

interface User {
  id: UserId;
  fname: string;
  mname?: string | null;
  lname: string;
  email: string;
  contact: {
    mobile: number;
  };
  address: {
    street: string;
    city: string;
    pin: number;
  };
}

class InMemory {
  private _db: Map<UserId, User>;
  constructor() {
    this._db = new Map<UserId, User>();
  }

  public insertUser(data: User): string {
    if (this._db.has(data.id)) throw new Error("User already exists");
    this._db.set(data.id, data);
    return `User Inserted Successfully : ${JSON.stringify(this._db.get(data.id)!)})`;
  }

  public getUser(id: UserId): User {
    if (!this._db.has(id)) throw new Error("User not found");
    return this._db.get(id)!;
  }

  public updateUser(id: UserId, data: Omit<User, "id">): string {
    if (!this._db.has(id)) throw new Error("User not found");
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
