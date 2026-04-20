#!/bin/bash
# build.sh — Run this locally to build React and bundle into Flask

echo "📦 Installing React dependencies..."
cd frontend
npm install

echo "🔨 Building React app..."
npm run build

echo "📁 Copying build to backend/static..."
cd ..
rm -rf backend/static
cp -r frontend/build backend/static

echo "✅ Build complete! backend/static is ready."
echo ""
echo "🚀 To run locally:"
echo "   cd backend"
echo "   pip install -r requirements.txt"
echo "   python app.py"
