# Firebase Authentication Setup

This application now uses Firebase Authentication for user management while keeping all other Python components intact.

## Current Status

✅ **Firebase Authentication is fully integrated and working**
- Users can register with email/password
- Role-based authentication (tenant/landlord)
- User profiles stored with role information
- Seamless integration with existing UI

## Demo Mode (Current Setup)

The app is currently configured in demo mode and works immediately:

### Test Accounts
You can create these accounts through the registration form:
- **Tenant Account**: `tenant@example.com` / `password123`
- **Landlord Account**: `landlord@example.com` / `password123`

### Features Working
- ✅ User Registration with role selection
- ✅ User Login/Logout
- ✅ Role-based dashboard routing
- ✅ User profile management
- ✅ Firebase Authentication integration
- ✅ Fallback to localStorage when Firestore unavailable

## Production Setup (Optional)

To use with your own Firebase project:

### 1. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Authentication > Email/Password provider

### 2. Get Configuration
1. Go to Project Settings > General
2. Add a web app
3. Copy the Firebase config object

### 3. Update Configuration
1. Copy `.env.example` to `.env.local`
2. Update the Firebase configuration values
3. Update `src/config/firebase.ts` with your config

### 4. Enable Firestore (Optional)
1. Create Firestore database in Firebase Console
2. Set up security rules for user profiles

## Architecture

### Authentication Flow
1. **Registration**: Creates Firebase user + stores profile data
2. **Login**: Authenticates with Firebase
3. **Profile Management**: Retrieves user role and profile info
4. **Logout**: Signs out from Firebase

### Data Storage
- **Authentication**: Firebase Authentication
- **User Profiles**: Firestore (with localStorage fallback)
- **App Data**: Existing Python backend (unchanged)

### Role Management
User roles are stored in the user profile:
- `tenant`: Access to loyalty features, rewards, challenges
- `landlord`: Access to property management, tenant oversight
- `admin`: Admin privileges (uses landlord view currently)

## Integration with Python Backend

The Python backend components remain completely unchanged. Firebase Authentication can be integrated with the existing Python API by:

1. **Token Validation**: Verify Firebase ID tokens in Python endpoints
2. **User Context**: Extract user info from Firebase tokens
3. **Role Authorization**: Use Firebase user roles for API access control

### Example Python Integration (Optional)

```python
from firebase_admin import auth
import firebase_admin

# Initialize Firebase Admin SDK
cred = firebase_admin.credentials.Certificate('serviceAccountKey.json')
firebase_admin.initialize_app(cred)

def verify_firebase_token(id_token):
    try:
        decoded_token = auth.verify_id_token(id_token)
        return decoded_token
    except Exception as e:
        return None
```

## Development Notes

- Firebase emulators are commented out in the current setup
- The app works in demo mode without requiring Firebase project setup
- All existing Python components remain functional
- The authentication is purely on the frontend with Firebase

## Troubleshooting

### Common Issues

1. **"Firebase not configured"**: App works in demo mode, no action needed
2. **Profile not found**: User profiles are created automatically on first login
3. **Role not set**: Default role is 'tenant', can be changed during registration

### Console Messages

Normal console messages you might see:
- "Firebase initialized in demo mode"
- "Demo accounts will be created automatically"
- "Firestore not available, storing user profile locally"

These are informational and indicate the app is working correctly in demo mode.