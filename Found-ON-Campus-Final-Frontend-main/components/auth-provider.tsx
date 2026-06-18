"use client"

import React, { createContext, useContext, useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { toast } from "sonner"

interface AuthContextType {
  logout: (message?: string) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [isLoggedOut, setIsLoggedOut] = useState(false)

  const logout = (message?: string) => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    
    if (message) {
      toast.error(message, {
        description: "Your session has expired for security reasons.",
        duration: 5000,
      })
    }
    
    // Use window.location for a full refresh on logout to clear all states
    window.location.href = "/login"
  }

  useEffect(() => {
    const checkToken = () => {
      const token = localStorage.getItem("token")
      if (!token) return

      try {
        // Simple JWT decode
        const payloadBase64 = token.split(".")[1]
        if (!payloadBase64) return
        
        const payloadJson = atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/'))
        const payload = JSON.parse(payloadJson)
        
        if (payload.exp) {
          const expirationTime = payload.exp * 1000 // Convert to ms
          const currentTime = Date.now()
          
          if (currentTime >= expirationTime) {
            logout("Session Expired")
          } else {
            // Set a timer for the remaining time
            const remainingTime = expirationTime - currentTime
            const timeout = setTimeout(() => {
              logout("Session Expired")
            }, remainingTime)
            
            return () => clearTimeout(timeout)
          }
        }
      } catch (e) {
        console.error("Token decoding failed", e)
      }
    }

    checkToken()
    
    // Periodically check (every minute) in case of system sleep/wake
    const interval = setInterval(checkToken, 60000)
    
    // Monkeypatch fetch to catch 401s globally
    const originalFetch = window.fetch
    window.fetch = async (...args) => {
      try {
        const response = await originalFetch(...args)
        if (response.status === 401 && !pathname.includes('/login')) {
          logout("Session Expired")
        }
        return response
      } catch (error) {
        throw error
      }
    }
    
    return () => {
      clearInterval(interval)
      window.fetch = originalFetch
    }
  }, [pathname])

  // Also listen for 401 unauthorized errors globally
  useEffect(() => {
    const handleUnauthorized = (event: any) => {
      if (event.detail?.status === 401) {
        logout("Unauthorized Access")
      }
    }
    
    window.addEventListener("unauthorized-api-call", handleUnauthorized)
    return () => window.removeEventListener("unauthorized-api-call", handleUnauthorized)
  }, [])

  return (
    <AuthContext.Provider value={{ logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
