# RepoFinder

RepoFinder is a full-stack web application that allows users to search for GitHub repositories and bookmark their favorite projects during an authenticated session.

The application is built with Angular 21 and ASP.NET Core 10. All GitHub API requests are handled by the backend, while the frontend provides a responsive interface for browsing and managing repositories.

[Getting Started](#getting-started) ·
[API Endpoints](#api-endpoints) ·
[Testing](#testing) ·
[Architecture](#architecture-and-technical-decisions)

## Application Preview

### Repository Search

Search GitHub repositories and explore results in a responsive gallery.

![Repository search and gallery](docs/screenshots/search.png)

### Authentication and Bookmarks

| Login | Bookmarks |
|:-----:|:---------:|
| ![Login page](docs/screenshots/login.png) | ![Bookmarks page](docs/screenshots/bookmarks.png) |

## Features

- JWT-based authentication with login and logout.
- GitHub repository search using the search button or Enter key.
- Responsive repository gallery with owner avatars, descriptions, programming languages and star counts.
- Direct links to GitHub repositories.
- Search result pagination.
- Bookmark management using custom server-side sessions.
- Dedicated bookmarks page with a live bookmark counter.
- Search state preservation when navigating between pages.
- Loading indicators, empty states and error handling.
- Automatic redirection when an authenticated API request returns an unauthorized response.

## Technology Stack

| Frontend | Backend |
|----------|---------|
| Angular 21 | ASP.NET Core 10 Web API |
| TypeScript | C# |
| Angular Material | JWT Bearer Authentication |
| SCSS | ASP.NET Core Identity PasswordHasher |
| Angular Signals | IMemoryCache |
| RxJS | HttpClient |
| Vitest | GitHub REST API |

## Project Structure

```text
RepoFinder/
├── client/                       Angular application
│   └── src/app/
│       ├── core/                 Services, models, guards and interceptors
│       ├── features/             Login, search and bookmarks pages
│       ├── layout/               Navigation and authenticated layout
│       └── shared/               Reusable UI components
├── server/
│   └── RepoFinder.Api/
│       ├── Configuration/        JWT configuration
│       ├── Controllers/          API endpoints
│       ├── DTOs/                 Request and response objects
│       ├── ExceptionHandlers/    Centralized exception handling
│       ├── Interfaces/           Service contracts
│       ├── Mappers/              GitHub response mapping
│       ├── Models/               Application models
│       ├── Services/             Business logic and GitHub integration
│       └── Sessions/             Custom session management
├── docs/                         Development and AI usage documentation
├── RepoFinder.slnx               .NET solution
└── README.md
```

## Architecture and Technical Decisions

### Authentication

The backend issues a signed JWT after successful authentication.
Each token contains a user identifier and a unique session identifier.

The frontend keeps the access token in memory and attaches it to authenticated API requests through an Angular HTTP interceptor.

The backend validates both the JWT and its associated session. Logging out invalidates the session, preventing further use of the token.

### Custom Session Management

A custom session store was implemented using `IMemoryCache`.

Each authenticated session contains its own collection of bookmarked repositories. The complete GitHub repository JSON is preserved using `JsonElement`, while lightweight DTOs are returned to the frontend.

Sessions expire automatically and are removed on logout. No database is required.

### GitHub API Integration

Repository searches are performed exclusively by the backend using `HttpClient`.

Original GitHub search results are temporarily cached using a combination of session ID and repository ID. When adding a bookmark, the client sends only the repository ID, and the backend retrieves the original repository data from the cache.

This approach preserves the complete repository information without requiring the client to submit the full GitHub response.

### Frontend State Management

Angular Signals are used to manage authentication, bookmarks and search state.

The most recent search results and selected page are preserved when navigating between Search and Bookmarks, avoiding unnecessary API requests.

### Error Handling

The backend uses centralized exception handling with `IExceptionHandler` and `ProblemDetails`.

The frontend displays appropriate messages for authentication failures, invalid searches, expired search results, GitHub rate limits and temporary service errors.

## Getting Started

### Prerequisites

The application was developed and tested using the following environment:

| Requirement | Version |
|-------------|---------|
| .NET SDK | 10.0.405 |
| Node.js | 22.15.0 |
| npm | 11 (dependency installation) |
| Angular | 21 |
| Git | Required for cloning the repository |

The following instructions use PowerShell on Windows.

A global Angular CLI installation is not required.

### 1. Clone the repository

```powershell
git clone https://github.com/raheli19/RepoFinder.git
cd RepoFinder
```

### 2. Restore backend dependencies

From the repository root, run:

```powershell
dotnet restore
```

### 3. Configure the HTTPS development certificate

```powershell
dotnet dev-certs https --trust
```

Accept the certificate trust prompt if requested.

### 4. Configure backend secrets

The application uses .NET User Secrets for local development.
The project is already configured with a UserSecretsId.

#### Generate a JWT signing key

Run the following PowerShell commands to generate a random
256-bit signing key and store it in User Secrets.

```powershell
$key = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($key)
$rng.Dispose()

$secretKey = [Convert]::ToBase64String($key)

dotnet user-secrets set "Jwt:SecretKey" $secretKey --project server/RepoFinder.Api

Remove-Variable key, secretKey
```

Each developer should generate their own signing key.

#### Configure demo accounts

Run the following commands from the repository root:

```powershell
dotnet user-secrets set "DemoAccounts:demo1" "DemoUser1!2026" --project server/RepoFinder.Api

dotnet user-secrets set "DemoAccounts:demo2" "DemoUser2!2026" --project server/RepoFinder.Api
```

The following accounts are available after completing the configuration:

| Username | Password |
|----------|----------|
| demo1 | DemoUser1!2026 |
| demo2 | DemoUser2!2026 |

These credentials are intended exclusively for local demonstration
and testing purposes.

Each login creates an independent session, allowing bookmark
isolation to be tested between users.

Passwords are hashed using ASP.NET Core Identity's `PasswordHasher`
when the demo user store is initialized.

#### Optional – Configure a GitHub personal access token

The application works without a GitHub personal access token.

However, GitHub applies search API rate limits:

| Authentication | Repository search requests |
|----------------|----------------------------|
| Unauthenticated | 10 per minute |
| Authenticated | 30 per minute |

To increase the available quota, create a fine-grained personal
access token with read-only access to public repositories.

Store the token using .NET User Secrets:

```powershell
$token = Read-Host "GitHub token" -AsSecureString

@{ "GitHub:Token" = [System.Net.NetworkCredential]::new('', $token).Password } | ConvertTo-Json -Compress | dotnet user-secrets set --project server/RepoFinder.Api

$token.Dispose()
Remove-Variable token
```

The GitHub token is used exclusively by the backend.

Never commit personal access tokens or JWT signing keys to source control.

.NET User Secrets stores configuration outside the repository
in an unencrypted local file and is intended for development only.

### 5. Run the backend

From the repository root, run:

```powershell
dotnet run --project server/RepoFinder.Api --launch-profile https
```

The API will be available at:

- HTTPS: https://localhost:7207
- HTTP: http://localhost:5072

Keep this terminal open while running the application.

### 6. Run the frontend

Open a second terminal from the repository root.

Navigate to the Angular application:

```powershell
cd client
```

Install the dependencies using the committed lock file:

```powershell
npx npm@11 ci
```

Start the Angular development server:

```powershell
node --use-system-ca ./node_modules/@angular/cli/bin/ng.js serve
```

Open the application in your browser:

[http://localhost:4200](http://localhost:4200)

Sign in using one of the demo accounts configured earlier.

The Angular development proxy forwards API requests to the
ASP.NET Core backend at `https://localhost:7207`.

The `--use-system-ca` option allows Node.js to use the trusted
system certificates, including the local HTTPS development certificate.

Both the frontend and backend must remain running.

## API Endpoints

All authenticated endpoints require a valid JWT Bearer token
and an active server-side session.

| Method | Endpoint | Authentication | Description |
|--------|----------|----------------|-------------|
| POST | `/api/auth/login` | No | Authenticate a user and create a session |
| POST | `/api/auth/logout` | Yes | Invalidate the current session |
| GET | `/api/repositories/search` | Yes | Search GitHub repositories |
| GET | `/api/bookmarks` | Yes | Retrieve saved repositories |
| POST | `/api/bookmarks` | Yes | Add a repository to bookmarks |
| DELETE | `/api/bookmarks/{id}` | Yes | Remove a bookmarked repository |

### Search example

```http
GET /api/repositories/search?q=angular&page=1&perPage=12
Authorization: Bearer <access_token>
```

| Parameter | Required | Default | Description |
|-----------|----------|---------|-------------|
| `q` | Yes | — | Search keyword |
| `page` | No | 1 | Page number |
| `perPage` | No | 12 | Results per page, between 1 and 100 |

### Add bookmark example

```http
POST /api/bookmarks
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "repositoryId": 24195339
}
```

The repository must be available in the current session's
temporary search cache.

## Testing

### Frontend automated tests

The frontend includes 83 automated tests across 12 test files,
using Vitest and Angular TestBed.

Test coverage includes:

- Authentication and login form validation.
- JWT interceptor behavior.
- Repository search and pagination.
- Bookmark creation and removal.
- Search state preservation.
- Component rendering and error handling.

From the `client` directory, run:

```powershell
npx ng test --watch=false
```

### Frontend production build

```powershell
npx ng build
```

### Backend build

From the repository root, run:

```powershell
dotnet build
```

### Manual API and integration testing

Backend endpoints were tested using Thunder Client.
Frontend and backend integration was verified using Chrome DevTools.

The following scenarios were tested:

- Successful and unsuccessful authentication.
- Unauthorized requests and invalid tokens.
- Session invalidation after logout.
- Repository search and pagination.
- Invalid search parameters.
- Bookmark creation, retrieval and removal.
- Duplicate bookmark prevention.
- Bookmark isolation between users.
- GitHub API error handling.
- Responsive layouts on desktop and simulated mobile devices.

## Known Limitations

- Sessions and bookmarks are stored in memory and are lost when
  the backend restarts or the session expires.
- The default session duration is 30 minutes.
- The frontend stores the JWT in memory. Refreshing the browser
  requires the user to sign in again.
- Original GitHub search results are temporarily cached for
  five minutes, with a maximum of 500 cached entries across sessions.
  An expired or unavailable result must be searched again before
  it can be bookmarked.
- GitHub limits search access to the first 1,000 results per query.
- GitHub API rate limits depend on whether an optional personal
  access token is configured.
- Demo accounts are intended for local evaluation only.
- The in-memory session implementation is designed for a single
  backend instance.

## Dependency Review

At the time of the final dependency review, no known vulnerabilities
were reported in NuGet packages or npm production dependencies.

The full npm audit reported vulnerabilities in development dependencies.
Forced upgrades were avoided to preserve Angular 21 compatibility.
Further details are available in the development log.

## Additional Documentation

- [Development Log](docs/DEVELOPMENT.md)
- [AI Usage](docs/AI_USAGE.md)

## External Resources

- [GitHub REST API](https://docs.github.com/en/rest)
- [Angular Documentation](https://angular.dev/)
- [Angular Material](https://material.angular.dev/)
- [ASP.NET Core Documentation](https://learn.microsoft.com/aspnet/core/)