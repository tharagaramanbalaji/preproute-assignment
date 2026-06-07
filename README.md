# PrepRoute Assignment

A frontend-only test creation and management application built with React, TypeScript, and Vite.

The app covers the main flow for:

- logging in as an admin
- creating a test
- adding and editing questions
- importing questions from CSV
- previewing and publishing a test
- viewing tests from the dashboard

## Stack

- React 19
- TypeScript
- Vite
- React Router
- React Hook Form
- Axios

## Credentials

Use the following credentials on the login screen:

- Username: `vedant-admin`
- Password: `vedant123`

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm run dev
```

3. Open the local URL shown by Vite, typically:

```text
http://localhost:5173
```

## Production Build

Create a production build with:

```bash
npm run build
```

The build output is generated in `dist/`.

## Deployment Notes

This project is ready to deploy as a static frontend application.

Suitable platforms include:

- Vercel
- Netlify
- GitHub Pages
- Cloudflare Pages

Recommended deploy settings:

- Build command: `npm run build`
- Output directory: `dist`

## Application Flow

### 1. Login

The app starts at the login page. Use the provided admin credentials to enter the application.

### 2. Dashboard

The dashboard lists created tests and provides actions to:

- create a new test
- search tests
- filter by status
- open test preview
- delete tests

### 3. Create Test

The test creation screen lets the admin define:

- test name
- test type
- subject
- topics
- sub-topics
- marking scheme
- difficulty
- time
- number of questions

### 4. Add Questions

The question editor supports:

- MCQ entry
- rich text editing for the question body
- explanation/solution entry
- difficulty selection
- topic and sub-topic assignment
- optional image attachment
- question slot management
- CSV upload

### 5. Preview and Publish

The preview screen allows the admin to review the test and publish it.

## CSV Upload Format

The CSV import expects these required headers:

```text
question,option1,option2,option3,option4,correct_option
```

Optional headers:

```text
explanation,difficulty,topic,sub_topic
```

Accepted `correct_option` formats:

- `1`
- `2`
- `3`
- `4`
- `option1`
- `option2`
- `option3`
- `option4`
- `option 1`
- `option 2`
- `option 3`
- `option 4`

Accepted difficulty values are normalized into:

- `easy`
- `medium`
- `difficult`

A sample upload file is included at [sample_questions.csv](/C:/Users/Admin/Desktop/preproute-assignment/sample_questions.csv:1).

## Project Structure

```text
src/
  components/        Shared layout and UI pieces
  context/           Authentication and test creation state
  pages/             Main route screens
  services/          Mock API and seed data
  assets/            Static images
public/              Public assets
```

## Data Handling

This is a frontend application with mock persistence behavior. The app uses browser storage and frontend service abstractions to simulate CRUD flows for:

- tests
- questions
- subjects
- topics
- sub-topics

## Improvements Made

Before deployment, the following issues were cleaned up:

- removed unused code paths and imports
- removed duplicated question payload mapping
- fixed question draft typing for production build compatibility
- aligned difficulty values with the shared question model
- fixed CSV-imported question typing
- fixed image attachment typing in question drafts
- removed an invalid DOM prop from the content-editable editor

## Current Status

- `npm run build` passes successfully
- production assets are generated in `dist/`
- the app is deployable as a static frontend

## Remaining Notes

`npm run lint` still reports non-blocking issues that do not prevent production build output. Those can be cleaned up in a later quality pass if stricter CI checks are required.
