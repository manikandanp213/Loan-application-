"use client";

import React, { useState, useEffect } from 'react';
import { User } from '@/entities/User';
import { LoanApplication } from '@/entities/LoanApplication';
import { useToast } from '@/components/ui/use-toast';
import useAppLevelAuth from '@/hooks/useAppLevelAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, PartyPopper, XCircle } from 'lucide-react';
import { createPageUrl } from '@/utils';

type FormStep = 'eligibility' | 'details' | 'application' | 'confirmation';

export default function ApplyPage() {
  const { isLoggedIn } = useAppLevelAuth();
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [formStep, setFormStep] = useState<FormStep>('eligibility');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [age, setAge] = useState<number | ''>('');
  const [monthlySalary, setMonthlySalary] = useState<number | ''>('');
  const [eligibilityError, setEligibilityError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    gender: '',
    phone: '',
    bankAccountNumber: '',
    aadhaarNumber: '',
    panNumber: '',
  });

  const [loanData, setLoanData] = useState({
    loanAmount: '',
    loanPurpose: '',
    landSize: '',
    cropType: '',
    address: '',
  });

  useEffect(() => {
    if (isLoggedIn) {
      const fetchUser = async () => {
        try {
          const user = await User.me();
          setCurrentUser(user);
          if (user.isEligible) {
            setFormStep(user.panNumber ? 'application' : 'details');
          }
          setFormData({
            firstName: user.firstName || '',
            lastName: user.lastName || '',
            gender: user.gender || '',
            phone: user.phone || '',
            bankAccountNumber: user.bankAccountNumber || '',
            aadhaarNumber: user.aadhaarNumber || '',
            panNumber: user.panNumber || '',
          });
          setAge(user.age || '');
          setMonthlySalary(user.monthlySalary || '');
        } catch (error) {
          console.error("Failed to fetch user", error);
          toast({ title: "Error", description: "Could not fetch your profile.", variant: "destructive" });
        } finally {
          setLoading(false);
        }
      };
      fetchUser();
    }
  }, [isLoggedIn, toast]);

  const handleEligibilityCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    setEligibilityError(null);
    setIsSubmitting(true);

    const ageNum = Number(age);
    if (ageNum < 20 || ageNum > 45) {
      setEligibilityError("You are not eligible for a loan. Age must be between 20 and 45 years old.");
      setIsSubmitting(false);
      return;
    }
    if (Number(monthlySalary) < 15000) {
      setEligibilityError("You are not eligible for a loan as your monthly salary must be at least ₹15,000.");
      setIsSubmitting(false);
      return;
    }

    try {
      await User.updateMyUserData({ age: Number(age), monthlySalary: Number(monthlySalary), isEligible: true });
      setFormStep('details');
    } catch (error) {
      toast({ title: "Error", description: "Could not save your eligibility information.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDetailsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await User.updateMyUserData(formData);
      setFormStep('application');
    } catch (error) {
      toast({ title: "Error", description: "Could not save your personal details.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLoanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        loanAmount: Number(loanData.loanAmount),
        loanPurpose: loanData.loanPurpose,
        landSize: Number(loanData.landSize),
        cropType: loanData.cropType,
        address: loanData.address,
      };
      await LoanApplication.create(payload);
      setFormStep('confirmation');
    } catch (error) {
      toast({ title: "Error", description: "Failed to submit your loan application.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-96"><Loader2 className="h-8 w-8 animate-spin text-green-600" /></div>;
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mx-auto">
        {formStep === 'eligibility' && (
          <Card className="animate-fade-in">
            <CardHeader>
              <CardTitle className="text-2xl">Check Your Loan Eligibility</CardTitle>
              <CardDescription>Let's start with a few quick questions to see if you qualify.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleEligibilityCheck} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="age">Your Age</Label>
                  <Input id="age" type="number" placeholder="e.g., 25" value={age} onChange={(e) => setAge(e.target.value === '' ? '' : Number(e.target.value))} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="salary">Your Monthly Salary (in ₹)</Label>
                  <Input id="salary" type="number" placeholder="e.g., 25000" value={monthlySalary} onChange={(e) => setMonthlySalary(e.target.value === '' ? '' : Number(e.target.value))} required />
                </div>
                {eligibilityError && (
                  <Alert variant="destructive">
                    <XCircle className="h-4 w-4" />
                    <AlertTitle>Eligibility Check Failed</AlertTitle>
                    <AlertDescription>{eligibilityError}</AlertDescription>
                  </Alert>
                )}
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Check Eligibility
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {formStep === 'details' && (
          <Card className="animate-fade-in">
            <CardHeader>
              <CardTitle className="text-2xl">Personal & Financial Details</CardTitle>
              <CardDescription>Please provide your details. This information is kept secure.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleDetailsSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5"><Label htmlFor="firstName">First Name</Label><Input id="firstName" value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value})} required /></div>
                  <div className="space-y-1.5"><Label htmlFor="lastName">Last Name</Label><Input id="lastName" value={formData.lastName} onChange={(e) => setFormData({...formData, lastName: e.target.value})} required /></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5"><Label htmlFor="gender">Gender</Label><Select value={formData.gender} onValueChange={(value) => setFormData({...formData, gender: value})}><SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger><SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent></Select></div>
                  <div className="space-y-1.5"><Label htmlFor="phone">Phone Number</Label><Input id="phone" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} required /></div>
                </div>
                <div className="space-y-1.5"><Label htmlFor="bankAccount">Bank Account Number</Label><Input id="bankAccount" value={formData.bankAccountNumber} onChange={(e) => setFormData({...formData, bankAccountNumber: e.target.value})} required /></div>
                <div className="space-y-1.5"><Label htmlFor="aadhaar">Aadhaar Card Number</Label><Input id="aadhaar" value={formData.aadhaarNumber} onChange={(e) => setFormData({...formData, aadhaarNumber: e.target.value})} required /></div>
                <div className="space-y-1.5"><Label htmlFor="pan">PAN Card Number</Label><Input id="pan" value={formData.panNumber} onChange={(e) => setFormData({...formData, panNumber: e.target.value})} required /></div>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save and Continue
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {formStep === 'application' && (
          <Card className="animate-fade-in">
            <CardHeader>
              <CardTitle className="text-2xl">Loan Application Form</CardTitle>
              <CardDescription>You're eligible! Please fill out the loan details below.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLoanSubmit} className="space-y-4">
                <div className="space-y-1.5"><Label htmlFor="loanAmount">Loan Amount (₹)</Label><Input id="loanAmount" type="number" value={loanData.loanAmount} onChange={(e) => setLoanData({...loanData, loanAmount: e.target.value})} required /></div>
                <div className="space-y-1.5"><Label htmlFor="loanPurpose">Purpose of Loan</Label><Input id="loanPurpose" value={loanData.loanPurpose} onChange={(e) => setLoanData({...loanData, loanPurpose: e.target.value})} placeholder="e.g., Buying seeds, Tractor repair" required /></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5"><Label htmlFor="landSize">Land Size (acres)</Label><Input id="landSize" type="number" value={loanData.landSize} onChange={(e) => setLoanData({...loanData, landSize: e.target.value})} required /></div>
                  <div className="space-y-1.5"><Label htmlFor="cropType">Crop Type</Label><Input id="cropType" value={loanData.cropType} onChange={(e) => setLoanData({...loanData, cropType: e.target.value})} placeholder="e.g., Wheat, Cotton" required /></div>
                </div>
                <div className="space-y-1.5"><Label htmlFor="address">Full Address</Label><Input id="address" value={loanData.address} onChange={(e) => setLoanData({...loanData, address: e.target.value})} required /></div>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Submit Application
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {formStep === 'confirmation' && (
          <Card className="animate-fade-in text-center">
            <CardHeader>
              <div className="mx-auto h-16 w-16 flex items-center justify-center rounded-full bg-green-100 text-green-600 mb-4">
                <PartyPopper className="h-8 w-8" />
              </div>
              <CardTitle className="text-2xl">Application Submitted!</CardTitle>
              <CardDescription>Thank you for applying.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600 mb-6">Your loan application has been successfully submitted. We will review it and get back to you within 3-5 business days. You can track the status on your dashboard.</p>
              <Button asChild>
                <a href={createPageUrl("Dashboard")}>Go to Dashboard</a>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}