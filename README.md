# Secure Leave and Performance Review System

## Overview
This is a full-stack web application built with React (frontend) and Node.js (backend) that implements enterprise-grade security standards. The system manages employee leave requests and performance evaluations while complying with all five access control models (MAC, DAC, RBAC, RuBAC, ABAC).

## Key Features
- Multi-factor authentication (MFA) with TOTP
- JWT + session management for authentication
- Encrypted audit logging (AES-256)
- Automated encrypted backups
- All five access control models implemented
- Responsive design with Tailwind CSS

## Documentation
- [Requirements](Requirements.md) - Complete project requirements
- [Implementation Plan](IMPLEMENTATION_PLAN.md) - Detailed implementation roadmap
- [Current State Analysis](CURRENT_STATE_ANALYSIS.md) - Current project status
- [Project Summary](PROJECT_SUMMARY.md) - Overview of completed and pending work
- [Progress Tracker](PROGRESS_TRACKER.md) - Implementation progress checklist

## Technology Stack
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS
- **Backend**: Node.js 20, Express.js, TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT, TOTP MFA, reCAPTCHA v3
- **Security**: All 5 access control models (MAC, DAC, RBAC, RuBAC, ABAC)

## Project Structure
```
secure-leave-system/
├── client/                  # React + Vite frontend
├── server/                  # Node.js + Express backend
├── Requirements.md          # Project requirements
├── IMPLEMENTATION_PLAN.md   # Implementation roadmap
├── CURRENT_STATE_ANALYSIS.md # Project status analysis
└── PROJECT_SUMMARY.md       # Project overview
```