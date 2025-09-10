import { User } from "./models/User";

const user = new User({ id: 1 });


user.set({ name: 'New mojo', age: 36 });


user.save();