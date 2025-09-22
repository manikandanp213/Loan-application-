"use client";

import React, { useState, useEffect } from 'react';
import { User } from '@/entities/User';
import { LoanApplication } from '@/entities/LoanApplication';
import useAppLevelAuth from '@/hooks/useAppLevelAuth';
import { useToast } from '@/components/ui/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, UserCircle } from 'lucide-react';
import ApplicationList from '../components/dashboard/ApplicationList';

export default function DashboardPage() {
  const { isLoggedIn } = useAppLevelAuth();
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isLoggedIn) {
      const fetchData = async () => {
        try {
          const [user, apps] = await Promise.all([
            User.me(),
            LoanApplication.list("createdAt:desc")
          ]);
          setCurrentUser(user);
          setApplications(apps);
        } catch (error) {
          console.error("Failed to fetch dashboard data", error);
          toast({ title: "Error", description: "Could not fetch your dashboard data.", variant: "destructive" });
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }
  }, [isLoggedIn, toast]);

  if (loading) {
    return <div className="flex justify-center items-center h-96"><Loader2 className="h-8 w-8 animate-spin text-green-600" /></div>;
  }

  if (!currentUser) {
    return <div className="text-center py-12">Please log in to view your dashboard.</div>;
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="space-y-8">
        <h1 className="text-3xl font-bold text-green-800">Welcome, {currentUser.firstName}!</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCircle className="h-5 w-5" />
                  Your Profile
                </CardTitle>
                <CardDescription>Your personal and contact information.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Full Name:</span>
                  <span className="font-medium">{currentUser.firstName} {currentUser.lastName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Email:</span>
                  <span className="font-medium">{currentUser.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Phone:</span>
                  <span className="font-medium">{currentUser.phone || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Age:</span>
                  <span className="font-medium">{currentUser.age || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">PAN:</span>
                  <span className="font-medium">{currentUser.panNumber || 'N/A'}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2">
            <ApplicationList applications={applications} />
          </div>
        </div>
      </div>
    </div>
  );
}