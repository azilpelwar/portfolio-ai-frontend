# Configuration Guide

## Environment Setup

This application uses environment variables to manage API endpoints and other settings. This approach keeps sensitive configuration out of your git repository.

## Required Environment Variables

Create a `.env.local` file in your project root with the following variables:

```bash
# Portfolio API Base URL
REACT_APP_API_BASE_URL=https://your-api-id.execute-api.us-east-1.amazonaws.com/dev

# AI Analysis API Gateway URL
REACT_APP_AI_API_URL=https://your-ai-api-id.execute-api.us-east-1.amazonaws.com/dev/analyze
```

## Environment File Setup

1. **Create `.env.local`** in your project root (same level as package.json)
2. **Add your API URLs** to the file
3. **Restart your development server** after making changes
4. **Never commit `.env.local`** to version control

## Example .env.local File

```bash
# Your actual API endpoints
REACT_APP_API_BASE_URL=https://your-api-id.execute-api.us-east-1.amazonaws.com/dev
REACT_APP_AI_API_URL=https://your-api-id.execute-api.us-east-1.amazonaws.com/dev/analyze
```

## Security Notes

- **Never commit `.env.local` files to version control**
- The `X-User-ID` header is automatically included in all portfolio API requests
- Update the user ID in the UI to match your authentication system
- Environment variables are only loaded on the client side in React

## Testing

After setting up your `.env.local` file:
1. **Restart your development server** (required for environment variable changes)
2. Test portfolio operations (add/edit/delete holdings)
3. Test AI chat functionality
4. Verify API calls in browser developer tools

## Troubleshooting

If you see configuration errors:
1. Check that `.env.local` exists in your project root
2. Verify environment variable names start with `REACT_APP_`
3. Restart your development server after changes
4. Check browser console for specific error messages

## Git Ignore

Make sure your `.gitignore` file includes:
```
.env.local
.env.development.local
.env.test.local
.env.production.local
```
