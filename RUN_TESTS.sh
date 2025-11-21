#!/bin/bash
# Test execution script for In The Pocket admin routes
# Usage: ./RUN_TESTS.sh [watch|verbose|specific-test]

set -e

echo "🧪 In The Pocket - Backend Test Suite"
echo "======================================"
echo ""

# Check if jest is installed
if ! command -v npx &> /dev/null; then
    echo "❌ Error: npx not found. Please install Node.js"
    exit 1
fi

# Parse command line arguments
if [ "$1" == "watch" ]; then
    echo "Running tests in watch mode..."
    NODE_ENV=test npx jest --config jest.config.js --watch
elif [ "$1" == "verbose" ]; then
    echo "Running tests with verbose output..."
    NODE_ENV=test npx jest --config jest.config.js --verbose
elif [ "$1" == "coverage" ]; then
    echo "Running tests with coverage report..."
    NODE_ENV=test npx jest --config jest.config.js --coverage
elif [ "$1" == "analytics" ]; then
    echo "Running analytics tests only..."
    NODE_ENV=test npx jest --config jest.config.js -t "analytics"
elif [ "$1" == "proposals" ]; then
    echo "Running sponsorship proposals tests only..."
    NODE_ENV=test npx jest --config jest.config.js -t "sponsorship-proposals"
elif [ -n "$1" ]; then
    echo "Running tests matching: $1"
    NODE_ENV=test npx jest --config jest.config.js -t "$1"
else
    echo "Running all tests..."
    NODE_ENV=test npx jest --config jest.config.js --maxWorkers=1
fi

echo ""
echo "✅ Test execution complete!"
