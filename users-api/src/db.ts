import {Pool} from "pg";
import camelCase from 'lodash.camelcase';

function uncamelCase(name: string) {
  const length = name.length;
  let result: string = "";
  for (let i = 0; i < length; ++i) {
    let char = name[i];
    if (char >= 'A' && char <= 'Z') {
      result += '_';
      char = char.toLowerCase();
    }
    result += char;
  }
  return result;
}

const pool = new Pool({
  user: process.env.POSTGRES_USER,
  host: process.env.POSTGRES_HOSTNAME,
  database: process.env.POSTGRES_DB,
  password: process.env.POSTGRES_PASSWORD,
  port: Number.parseInt(process.env.POSTGRES_PORT||"5432"),
});
pool.on('connect', (client: any) => {
  client.connection.on('rowDescription', (msg: any) => {
    for (const field of msg.fields) {
      field.name = camelCase(field.name);
    }
    client.activeQuery.handleRowDescription(msg);
  })
});

export enum Gender {
  Male = "Male",
  Female = "Female"
}

export interface User {
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  gender: Gender;
  email: string;
  admin: boolean, 
  preferences?: number[];  
}

export function user_from_object(obj: any): User {
  return {
    username: (obj.username || ""),
    password: (obj.password || ""),
    firstName: (obj.firstName || ""),
    lastName: (obj.lastName || ""),
    gender: (obj.gender || "Male"),
    email: (obj.email || ""),
    admin: (obj.admin || false),
    preferences: (obj.preferences || [])
  };
}

export interface UserPreferences {
  userId: String;
  topics: number[];
}

export default {
  pool: pool,

  getAllUsers: (): Promise<User[]> => {
    return new Promise((acc, rej) => {
      pool.query(
        `SELECT u.username, u.password, u.first_name, u.last_name, u.gender, u.email, u.admin,
                COALESCE(JSON_AGG(up.topic::INTEGER) FILTER (WHERE up.topic IS NOT NULL), '[]') AS preferences
         FROM users u
         LEFT JOIN user_preferences up ON u.username = up.user_id
         GROUP BY u.username`,
        [],
        (error, results) => {
          if (error) {
            rej(error);
          } else {
            const users: User[] = results.rows;
            acc(users);
          }
        }
      );
    });
  },

  getUserById: (userId: string): Promise<User | null> => {
    return new Promise((acc, rej) => {
      pool.query(
        `SELECT u.username, u.password, u.first_name, u.last_name, u.gender, u.email, u.admin,
                COALESCE(JSON_AGG(up.topic::INTEGER) FILTER (WHERE up.topic IS NOT NULL), '[]') AS preferences
         FROM users u
         LEFT JOIN user_preferences up ON u.username = up.user_id
         WHERE u.username = $1
         GROUP BY u.username`,
        [userId],
        (error, results) => {
          if (error) {
            rej(error);
          } else if (results.rows.length === 0) {
            acc(null);
          } else {
            const user: User = results.rows[0];
            acc(user);
          }
        }
      );
    });
  },
  
  addUser: (user: User, preferences: string[]): Promise<void> => {
    return new Promise((acc, rej) => {
      pool.query(
        "INSERT INTO users (username, password, first_name, last_name, gender, email, admin) VALUES ($1, $2, $3, $4, $5, $6, $7)",
        [user.username, user.password, user.firstName, user.lastName, user.gender, user.email, user.admin],
        (error, results) => {
          if (error) {
            rej(error);
          } else {
            const preferencePromises = preferences.map((topic) => {
              return pool.query(
                "INSERT INTO user_preferences (user_id, topic) VALUES ($1, $2)",
                [user.username, topic]
              );
            });

            Promise.all(preferencePromises)
              .then(() => acc())
              .catch((prefError) => rej(prefError));
          }
        }
      );
    });
  },

  updateUser: (userId: string, updates: Partial<User>): Promise<void> => {
    const fields = Object.keys(updates);
    const values = Object.values(updates);
    const setQuery = fields.map((field, index) => `${uncamelCase(field)} = $${index + 1}`).join(", ");

    return new Promise((acc, rej) => {
      if (fields.length === 0) {
        acc();
        return;
      }

      pool.query(
        `UPDATE users SET ${setQuery} WHERE username = $${fields.length + 1}`,
        [...values, userId],
        (error) => {
          if (error) {
            rej(error);
          } else {
            acc();
          }
        }
      );
    });
  },

updateUserPreferences: (userId: string, preferences: string[]): Promise<void> => {
  return new Promise((acc, rej) => {
    pool.query("DELETE FROM user_preferences WHERE user_id = $1", [userId], (error) => {
      if (error) {
        rej(error);
        return;
      }

      const preferencePromises = preferences.map((topic) => {
        return pool.query(
          "INSERT INTO user_preferences (user_id, topic) VALUES ($1, $2)",
          [userId, topic]
        );
      });

      Promise.all(preferencePromises)
        .then(() => acc())
        .catch((prefError) => rej(prefError));
    });
  });
},


deleteUser: (userId: string): Promise<void> => {
    return new Promise((acc, rej) => {
      pool.query("DELETE FROM users WHERE username = $1", [userId], (error) => {
        if (error) {
          rej(error);
        } else {
          acc();
        }
      });
    });
  },

  getUserPreferences: (): Promise<UserPreferences[]> => {
    return new Promise((acc, rej) => {
      pool.query(`SELECT u.username AS "user_id", ARRAY_AGG(up.topic) AS topics FROM users u LEFT JOIN user_preferences up ON u.username = up.user_id GROUP BY u.username`,
        [],
        (error, results) => {
          if (error) {
            rej(error);
          } else {
            let usermap = new Map<String, UserPreferences>;
            results.rows.forEach((userPreferences: UserPreferences) => {
              userPreferences.topics = userPreferences.topics.filter((value) => value !== undefined && value !== null);
            });
            acc(results.rows);
          }
        }
      );
    });
  },

  validateUser: (user: User): boolean => {
    return (
      user.username.length > 0 &&
      user.password.length > 0 &&
      user.firstName.length > 0 &&
      user.lastName.length > 0 &&
      user.email.length > 0 &&
      Object.values(Gender).includes(user.gender)
    );
  },
};

