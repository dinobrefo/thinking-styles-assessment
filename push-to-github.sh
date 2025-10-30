#!/bin/bash

# Script to push the repository to GitHub
# Replace YOUR_USERNAME and YOUR_REPO_NAME with your actual GitHub username and repository name

echo "Setting up GitHub repository..."
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

echo "Setting main branch..."
git branch -M main

echo "Pushing to GitHub..."
git push -u origin main

echo "Done! Your repository has been pushed to GitHub."