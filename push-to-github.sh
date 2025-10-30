#!/bin/bash

# Script to push the repository to GitHub
# Instructions:
# 1. Create a new repository on GitHub at https://github.com/new
# 2. Name it "thinking-styles-assessment" (or your preferred name)
# 3. Replace YOUR_USERNAME below with your actual GitHub username
# 4. Replace YOUR_REPO_NAME below with your actual repository name
# 5. Run this script: ./push-to-github.sh

# IMPORTANT: Update these variables with your GitHub username and repository name
YOUR_USERNAME="YOUR_USERNAME"
YOUR_REPO_NAME="thinking-styles-assessment"

echo "Setting up GitHub repository..."
git remote add origin https://github.com/$YOUR_USERNAME/$YOUR_REPO_NAME.git

echo "Setting main branch..."
git branch -M main

echo "Pushing to GitHub..."
git push -u origin main

echo "Done! Your repository has been pushed to GitHub."
echo "Visit: https://github.com/$YOUR_USERNAME/$YOUR_REPO_NAME"