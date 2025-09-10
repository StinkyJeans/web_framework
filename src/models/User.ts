interface UserProps {
  id?: number,
  name?: string;
  age?: number;
}

type Callback = () => void;

export class User {
  events: { [key: string]: Callback[] } = {};

  constructor(private data: UserProps) {}

  get(propName: string): number | string {
    return this.data[propName];
  }

  set(update: UserProps): void {
    Object.assign(this.data, update);
  }

  on(eventName: string, callback: Callback): void {
    const handlers = this.events[eventName] || [];
    handlers.push(callback);
    this.events[eventName] = handlers;
  }

  trigger(eventName: string): void {
    const handlers = this.events[eventName];
    if (!handlers || handlers.length === 0) {
      return;
    }
    handlers.forEach((callback) => {
        callback();
    })
  }

  async fetch(): Promise<void> {
    try {
      const response = await fetch(`http://localhost:3000/users/${this.get('id')}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      this.set(data);
      
    } catch (error) {
      console.error('❌ Error fetching user:', error);
      throw error;
    }
  }

  async save(): Promise<void> {
    try {
      if (this.get('id')) {
        // Update existing user
        const response = await fetch(`http://localhost:3000/users/${this.get('id')}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(this.data),
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        this.set(data);
        this.trigger('save');
        
      } else {
        // Create new user
        const response = await fetch('http://localhost:3000/users', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(this.data),
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        this.set(data); // This will set the ID returned from the server
        this.trigger('save');
      }
      
    } catch (error) {
      console.error('❌ Error saving user:', error);
      throw error;
    }
  }
}