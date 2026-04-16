import React from 'react';
import { Redirect } from "wouter";
import { useApp } from "@/lib/store";

export default function NotFound() {
  const { currentUser } = useApp();
  return <Redirect to={currentUser ? "/dashboard" : "/login"} />;
}
