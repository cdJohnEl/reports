import admin from 'firebase-admin'
import * as path from 'path'
import * as fs from 'fs'

let app: admin.app.App | null = null

// Environment variable for service account (recommended for production)
// Or fallback to local file for development
export function getFirebaseAdmin(): admin.app.App {
  if (app) return app

  try {
    let credential: admin.credential.Credential

    // Try environment variable first (recommended for Vercel deployment)
    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
      let keyStr = process.env.FIREBASE_SERVICE_ACCOUNT_KEY.trim()
      if ((keyStr.startsWith("'") && keyStr.endsWith("'")) || (keyStr.startsWith('"') && keyStr.endsWith('"'))) {
        keyStr = keyStr.slice(1, -1).trim()
      }
      const lastBrace = keyStr.lastIndexOf('}')
      if (lastBrace !== -1) {
        keyStr = keyStr.substring(0, lastBrace + 1)
      }
      const serviceAccount = JSON.parse(keyStr)
      credential = admin.credential.cert(serviceAccount as admin.ServiceAccount)
    } else {
      // Fallback to local file for development
      // Try multiple possible locations
      const possiblePaths = [
        path.join(process.cwd(), '../test-project-ae7c5-firebase-adminsdk-fbsvc-b8e0f4641f.json'),
        path.join(process.cwd(), 'test-project-ae7c5-firebase-adminsdk-fbsvc-b8e0f4641f.json'),
        path.join(process.cwd(), '../../test-project-ae7c5-firebase-adminsdk-fbsvc-b8e0f4641f.json'),
      ]

      let serviceAccountPath: string | null = null
      for (const testPath of possiblePaths) {
        if (fs.existsSync(testPath)) {
          serviceAccountPath = testPath
          break
        }
      }

      if (!serviceAccountPath) {
        throw new Error(`Service account file not found. Tried: ${possiblePaths.join(', ')}`)
      }

      // Read file directly instead of using require
      let serviceAccountJson = fs.readFileSync(serviceAccountPath, 'utf-8').trim()
      const lastBrace = serviceAccountJson.lastIndexOf('}')
      if (lastBrace !== -1) {
        serviceAccountJson = serviceAccountJson.substring(0, lastBrace + 1)
      }
      const serviceAccount = JSON.parse(serviceAccountJson)
      credential = admin.credential.cert(serviceAccount as admin.ServiceAccount)
    }

    app = admin.initializeApp({
      credential
    })

    return app
  } catch (error) {
    if (error instanceof SyntaxError) {
      console.error('JSON parsing details:');
      if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
        let keyStr = process.env.FIREBASE_SERVICE_ACCOUNT_KEY.trim()
        if ((keyStr.startsWith("'") && keyStr.endsWith("'")) || (keyStr.startsWith('"') && keyStr.endsWith('"'))) {
          keyStr = keyStr.slice(1, -1).trim()
        }
        console.error('FIREBASE_SERVICE_ACCOUNT_KEY length:', keyStr.length)
        console.error('Trailing 50 characters:', JSON.stringify(keyStr.slice(-50)))
        const charCodes = []
        for (let i = Math.max(0, keyStr.length - 20); i < keyStr.length; i++) {
          charCodes.push(`${keyStr[i]}:${keyStr.charCodeAt(i)}`)
        }
        console.error('Trailing char codes:', charCodes.join(', '))
      }
    }
    console.error('Error initializing Firebase Admin:', error)
    throw new Error('Failed to initialize Firebase Admin. Ensure FIREBASE_SERVICE_ACCOUNT_KEY env var is set or service account file exists.')
  }
}

export function getFirestore(): admin.firestore.Firestore {
  const firebase = getFirebaseAdmin()
  return firebase.firestore()
}

// Collections
export const MEMBERS_COLLECTION = 'members'
export const DUES_COLLECTION = 'monthlyDues'
