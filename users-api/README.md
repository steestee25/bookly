# Users Service 
 
| API | Desc | 
| --- | ---  | 
| POST /api/login | Authenticates a user and returns a JWT token. | 
| POST /api/renew | Renews the authentication token for a logged-in user. | 
| GET /api/users | Returns a list of all users (Admin access required). | 
| GET /api/users/:userid | Returns user details for the specified userid (Admin or same user access required). | 
| POST /api/users | Creates a new user. If the user is an admin, authentication and admin privileges are required. | 
| PUT /api/users/:userid | Updates user information for the specified userid (Admin or same user access required). | 
| DELETE /api/users/:userid | Deletes a user based on the given userid (Admin or same user access required). | 
| GET /api/powerload/users | Returns all users with their preferences (API access required). | 
| GET /api | Returns a list of available endpoints. |
