# DebugMind

**An AI-powered diagnostic tutor for C++ programming.**

DebugMind helps learners understand programming errors by collecting compiler and static-analysis evidence, identifying likely misconceptions, and generating targeted explanations and practice.

## Features

- C++ code analysis and diagnostic feedback.
- Misconception classification using an AI model.
- Compiler-based error detection.
- Static analysis using Clang-Tidy and Cppcheck.
- Runtime diagnostics using AddressSanitizer and UndefinedBehaviorSanitizer.
- AI-assisted answer evaluation and practice.
- User authentication and email verification.
- Learning progress tracking.

## Technology Stack

### Frontend
- React 18
- TypeScript
- Vite
- Tailwind CSS
- Monaco Editor
- Recharts

### Backend
- Python
- FastAPI
- Pydantic
- SQLite
- Ollama

### C++ Analysis Tools
- GCC (`g++`)
- Clang-Tidy
- Cppcheck
- AddressSanitizer
- UndefinedBehaviorSanitizer

## Project Structure

```text
DebugMind/
├── backend/
│   ├── main.py
│   ├── auth.py
│   ├── database.py
│   ├── practice.py
│   ├── progress.py
│   └── codingo.py
├── frontend/
│   ├── src/
│   ├── package.json
│   └── package-lock.json
├── src/
│   ├── classifier/
│   ├── evidence/
│   └── taxonomy/
├── tests/
├── requirements.txt
└── README.md
