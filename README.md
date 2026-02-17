## Bookmark Manager

A production-ready bookmark manager built with Next.js + Supabase that allows users to securely save and manage personal bookmarks with Google OAuth authentication and real-time updates.

This project focuses on authentication, data security, real-time systems, and deployment — not just UI.

## Live Demo

https://bookmark-manager-theta-plum.vercel.app/

## Features

Google OAuth login (No email/password)

Add bookmark (Title + URL)

Private user data (Row Level Security)

Environment-based configuration

## Frontend

Next.js (App Router)

React Hooks

## Backend / Database

Supabase (PostgreSQL)

Supabase Auth (Google OAuth)

Supabase Realtime

## Deployment

Vercel

## Project Structure

bookmark-manager/
│── app/
│── components/
│── lib/
│── public/
│── .env.local
│── README.md

## Challenges Faced & Solutions

1. OAuth Login Stuck on "Authenticating"

Problem : Google login was slow or stuck after deployment.

Cause: Incorrect redirect URL and missing environment variables.

Solution: Configured correct OAuth callback URL in Supabase

          Added environment variables in Vercel

          Redeployed application

2. Deployment Failures on Vercel

Problem: Build errors due to missing environment variables.

Solution: Moved secrets to Vercel Environment Settings

          Used .env.local for local development

3. User Data Exposure Risk

Problem: Potential access to other users' bookmarks.

Solution: Enabled Row Level Security

          Added policy restricting access by user_id
