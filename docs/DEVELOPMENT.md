# Development Log

## Step 1 - Requirements and Planning
- Analyzed the project requirements.
- Selected Angular 21, Angular Material and ASP.NET Core 10.
- Planned the frontend and backend architecture.

## Step 2 - Project Initialization
- Created the RepoFinder root folder.
- Opened the workspace in VS Code.
- Initialized Git with a main branch.
- Created the .gitignore file.
- Created the .NET solution (RepoFinder.slnx).
- Created the server folder.
- Generated the ASP.NET Core Web API project.
- Added the API project to the solution.

## Step 3 - Backend Configuration
- Reviewed the generated project files.
- Built the application.
- Fixed the Microsoft.OpenApi vulnerability by upgrading to 2.7.5.
- Configured the local HTTPS certificate.
- Started the server and tested the WeatherForecast endpoint.

## Step 4 - GitHub Setup
- Created the remote GitHub repository.
- Connected the local repository to GitHub.
- Pushed the initial commits.

## Step 5 - Backend Preparation
- Removed the default WeatherForecast files.
- Updated the HTTP request file.
- Analyzed the GitHub API response.
- Created the Models, DTOs, Services and Interfaces folders.

## Step 6 - Documentation
- Created the docs folder.
- Added the development log and AI usage documentation.

## Step 7 - Data Models and Mapping
- Created GitHubSearchResponse to deserialize GitHub search results.
- Created RepositoryDto to expose selected repository information.
- Implemented RepositoryMapper to convert JSON objects into DTOs.
- Preserved the original JSON for future bookmark storage.
- Successfully compiled the application.

## Step 8 - GitHub API Integration
- Created IGitHubService and GitHubService.
- Configured HttpClient using dependency injection.
- Implemented the repository search endpoint.
- Added pagination and input validation.
- Tested valid searches, invalid parameters and empty results.

## Step 9 - Error Handling
- Implemented a global exception handler using IExceptionHandler.
- Standardized error responses using ProblemDetails.
- Tested exception handling by simulating a GitHub API failure.
- Added reusable HTTP requests for manual testing.

## Step 10 - JWT Authentication Setup
- Installed and configured JWT Bearer authentication.
- Updated vulnerable dependencies and the .NET SDK.
- Generated a signing key and stored it using .NET User Secrets.
- Configured token validation and protected the search endpoint.
- Verified that anonymous requests return HTTP 401.
- Created the User model, login DTOs and token generation service.

## Step 11 - Custom Session Management
- Created a custom session store using IMemoryCache.
- Implemented session creation, retrieval, validation and removal.
- Associated each session with a unique identifier and user ID.
- Configured automatic session expiration.

## Step 12 - Authentication and Authorization
- Created two demonstration accounts using User Secrets.
- Implemented password hashing and credential verification.
- Created login and logout endpoints.
- Integrated session identifiers into JWT claims.
- Tested authentication using Thunder Client.

## Step 13 - Session Revocation
- Identified that JWTs remained usable after logout.
- Added session validation using OnTokenValidated.
- Verified that revoked sessions return HTTP 401.
- Successfully tested the complete authentication lifecycle.

## Step 14 - Repository Caching
- Implemented a temporary cache for complete GitHub search results.
- Configured a five-minute expiration and a 500-entry capacity.
- Isolated cached results by session ID.

## Step 15 - Bookmark Management
- Implemented BookmarkService and BookmarksController.
- Added endpoints to retrieve, add and remove bookmarks.
- Stored complete repository JSON objects in user sessions.
- Prevented duplicate bookmarks.

## Step 16 - Backend Testing
- Executed 15 manual bookmark and authentication scenarios.
- Verified session and cache isolation between two users.
- Tested duplicate bookmarks and invalid repository IDs.
- Verified bookmark deletion and unauthorized access.
- All 15 scenarios passed.

## Step 17 - Frontend Initialization
- Created an Angular 21 application using standalone components.
- Enabled routing and SCSS.
- Resolved an npm installation issue using npm 11.
- Configured VS Code to use the project's TypeScript 5.9.3 version.
- Removed the default Angular template.
- Updated and successfully executed the initial unit tests using Vitest.
- Verified that npm audit reported no known vulnerabilities in production dependencies.
- Identified 18 remaining vulnerabilities in development dependencies for further review.

## Step 18 - UI Setup and Frontend Architecture
- Installed Angular Material 21.
- Defined a global color palette, typography and reusable SCSS variables.
- Organized the frontend into core, features, shared and layout folders.
- Designed the initial login and repository search interfaces.

## Step 19 - Backend Communication
- Configured the Angular development proxy to communicate with the .NET API.
- Verified HTTPS communication through the proxy.
- Confirmed that protected endpoints return HTTP 401 without a JWT.

## Step 20 - TypeScript Models
- Created authentication, repository and bookmark interfaces.
- Aligned frontend models with backend DTOs.
- Defined nullable properties and API response types.

## Step 21 - Frontend Authentication
- Configured Angular HttpClient.
- Implemented AuthService using Signals and RxJS.
- Added in-memory JWT storage.
- Created an HTTP interceptor to attach JWTs to API requests.
- Implemented an authentication guard to protect private routes.
- Successfully compiled the frontend.

## Step 22 - Login Page
- Created the login component using Angular Material.
- Implemented Reactive Forms with input validation.
- Added password visibility controls and loading indicators.
- Designed a responsive login page using global SCSS variables.
- Connected the login form to the .NET authentication API.

## Step 23 - Routing and Navigation
- Configured lazy-loaded routes.
- Protected the search page with an authentication guard.
- Implemented automatic redirection after successful login.
- Verified that unauthenticated users are redirected to the login page.

## Step 24 - Frontend Integration Testing
- Tested empty fields and password visibility.
- Verified invalid credentials handling.
- Successfully authenticated against the backend.
- Tested protected navigation and browser refresh behavior.
- All seven manual test scenarios passed.

## Step 25 - Application Layout and Navigation
- Created a shared MainLayout for authenticated pages.
- Implemented nested routes for Search and Bookmarks.
- Protected child routes using the authentication guard.
- Created a responsive navigation bar using Angular Material.
- Added active route highlighting and a dynamic user avatar.
- Implemented the user dropdown menu and logout functionality.
- Successfully tested navigation and server-side logout.

## Step 26 - Frontend Component Testing
- Fixed missing routing providers in isolated component tests.
- Configured HTTP testing providers.
- Added tests for navigation links, branding and layout rendering.
- Successfully executed 11 Angular unit tests.

## Step 27 – Repository and bookmark services

- Implemented RepositoryService to communicate with the search API.
- Implemented BookmarkService to manage saved repositories.
- Used Angular Signals to keep the bookmark counter synchronized.
- Verified communication between Angular and the .NET API.

## Step 28 – Repository search

- Created a reusable search bar component.
- Supported search submission using the button and Enter key.
- Implemented loading, error and empty states.
- Fixed an issue where submitting the form caused a page reload.

## Step 29 – Repository gallery

- Created a reusable RepositoryCard component.
- Displayed repository details, owner avatars and GitHub links.
- Added bookmark and removal actions with visual feedback.
- Implemented a responsive gallery layout.

## Step 30 – Search state management

- Created SearchStateService to preserve search results when
  navigating between Search and Bookmarks.
- Preserved the search query, results and current page.

## Step 31 – Bookmarks page

- Displayed saved repositories using the RepositoryCard component.
- Added an empty state and a link back to the search page.
- Updated the gallery and bookmark counter after removal.

## Step 32 – GitHub API rate limits

- Investigated GitHub API rate limit errors.
- Added specific error handling for rate limit responses.
- Configured an optional GitHub personal access token using
  .NET User Secrets.
- Verified the authenticated search limit of 30 requests per minute.

## Step 33 – Pagination

- Implemented pagination with 12 repositories per page.
- Accounted for GitHub's limit of 1,000 accessible search results.
- Added responsive pagination controls.
- Implemented automatic scrolling when changing pages.

## Step 34 – Frontend testing

- Added tests for repository search and bookmark management.
- Tested search state restoration and pagination.
- Tested repository cards, notifications and error handling.
- Used HttpTestingController to simulate API responses.
- Fixed missing providers in component tests.

Validation:
- 62 frontend tests passed.
- Angular production build completed successfully.

## Step 35 – Session expiration handling

- Updated the authentication interceptor to handle unauthorized
  API responses.
- Implemented automatic session clearing and redirection to login.
- Prevented delayed responses from invalidating a newer session.
- Added a session expiration notification on the login page.
- Verified the behavior manually by restarting the backend
  during an authenticated session.

## Step 36 – Authentication testing

- Added automated tests for the JWT interceptor.
- Tested authentication headers and unauthorized responses.
- Tested login form validation, password visibility and error messages.
- Verified session expiration notifications and redirections.
- Tested duplicate login request prevention.

Validation:
- 83 frontend tests passed.
- Angular production build completed successfully.

## Step 37 – Code review and security checks

- Reviewed authentication, JWT validation and session management.
- Improved demo account initialization and credential validation.
- Added server-side validation for GitHub's pagination limit.
- Improved handling of GitHub API validation errors.
- Reviewed NuGet and npm dependencies for known vulnerabilities.
- Extended .gitignore to exclude private keys and certificates.
- Checked tracked files and Git history for sensitive files.

Validation:
- Backend and frontend builds completed successfully.
- All 83 frontend tests passed.
- No known vulnerabilities were reported in NuGet packages
  or npm production dependencies.
- npm reported 24 development dependency vulnerabilities.
  No compatible automatic fix was identified during the review.

  ## Step 38 – Final frontend improvements and validation

- Reviewed desktop and mobile layouts using Chrome DevTools.
- Added a custom SVG favicon matching the application's branding.
- Disabled spell checking and automatic capitalization in the search field.
- Improved pagination scrolling using Angular's afterNextRender.
- Verified navigation, search and bookmark management.
- Inspected browser console and network requests for unexpected errors
  and duplicate API calls.

Validation:
- All 83 frontend tests passed across 12 test files.
- Angular production build completed successfully.
- No unexpected console or HTTP errors were observed during testing.

Current limitation: refreshing the browser clears the in-memory
authentication state. Session restoration will be reviewed before delivery.