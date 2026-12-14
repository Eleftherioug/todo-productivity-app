# Daymark — To-Do Productivity App

Daymark is a responsive, static task manager. It runs in the browser and stores tasks in that browser's local storage. It does not require an application server, accounts, a database, or AI APIs.

## Features

- Add tasks with optional due dates; edit titles, mark tasks complete, and delete tasks
- Filter tasks by all, active, or completed
- See active and completed counts and overall completion progress
- Keep tasks between visits in the same browser
- Responsive layout with keyboard focus styles and accessible status feedback

## Run locally

Open `index.html` in a modern browser, or serve the project directory with any static web server. The app itself has no build step or runtime dependencies.

## Automated tests

Tests use Node.js's built-in test runner and do not need third-party packages. Install Node.js 22 or newer, then run:

```sh
npm ci
npm test
```

The tests cover task data validation and normalization, due date validation, creation/edit/completion/deletion operations, filtering, and progress counts. Browser storage error handling is implemented in the app and can be checked manually in a browser with storage disabled.

## Run with Docker

The image uses Nginx to serve the static files on port 8080, which is suitable for Cloud Run when the service container port is set to 8080.

```sh
docker build -t daymark .
docker run --rm -p 8080:8080 daymark
```

Open <http://localhost:8080>. Docker must be installed and running.

## Continuous integration

The workflow at `.github/workflows/ci.yml` runs `npm ci` and `npm test` for pushes and pull requests. It does not deploy the app.

## Google Cloud Run deployment

The current Dockerfile and Nginx configuration serve the static app on port 8080. To deploy manually after building and pushing an image to Artifact Registry:

```sh
gcloud run deploy todo-productivity-app \
  --image REGION-docker.pkg.dev/PROJECT_ID/REPOSITORY/daymark:TAG \
  --region REGION \
  --port 8080 \
  --allow-unauthenticated
```

Replace `REGION`, `PROJECT_ID`, `REPOSITORY`, and `TAG` with your values. Confirm the intended region, project, image repository, and access policy before deployment. No Google Cloud settings are changed by this repository setup.

### Optional automated deployment prerequisites

Automated deployment is not configured or activated. To add it later, provide:

- Google Cloud project ID and Cloud Run region
- Artifact Registry repository and image name
- A GitHub Actions authentication method for Google Cloud, preferably Workload Identity Federation (provider and service account identifiers), or a service account key stored as a GitHub secret if federation is unavailable
- IAM permissions for the workflow identity to push images and deploy/update the Cloud Run service, and to act as the configured runtime service account if required
- The target Cloud Run service name and whether unauthenticated access is intended

Do not commit credentials. Add deployment steps only after those values and permissions are configured and reviewed.

## Known limitations

- Tasks are stored only in the current browser profile. They do not sync across devices and can be removed if browser storage is cleared.
- This is a single-user, client-side app with no server backup, account system, or collaboration features.
- Google Fonts require an internet connection; fallback fonts are provided.

## AI usage

ChatGPT was used as a coding assistant to scaffold the MVP, suggest the interaction and layout structure, and draft documentation. The generated code and instructions should be reviewed and adapted by the project author. No AI API is called by the application.

## Project management and submission links

- GitHub repository: <https://github.com/Eleftherioug/todo-productivity-app>
- Google Cloud Run deployment: <https://todo-productivity-app-592279594473.us-central1.run.app>
- Jira project: <https://giorgoseleftheriou.atlassian.net/jira/software/projects/TPA/boards/1?filter=&groupBy=none>
- Confluence space: <https://giorgoseleftheriou.atlassian.net/wiki/spaces/TPA/overview>

Make sure the Jira project and Confluence space are publicly viewable before submission.
