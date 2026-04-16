import React from "react";
import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppProvider, useApp } from "@/lib/store";
import { Layout } from "@/components/layout";

import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Projects from "@/pages/projects";
import Tasks from "@/pages/tasks";
import Chat from "@/pages/chat";
import Slots from "@/pages/slots";
import Certificates from "@/pages/certificates";
import Files from "@/pages/files";
import Spreadsheet from "@/pages/spreadsheet";
import Meetings from "@/pages/meetings";
import Notifications from "@/pages/notifications";
import Analytics from "@/pages/analytics";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component, ...rest }: any) {
  const { currentUser } = useApp();
  if (!currentUser) return <Redirect to="/login" />;
  
  return (
    <Layout>
      <Component {...rest} />
    </Layout>
  );
}

function Router() {
  const { currentUser } = useApp();

  return (
    <Switch>
      <Route path="/login">
        {currentUser ? <Redirect to="/dashboard" /> : <Login />}
      </Route>
      <Route path="/">
        <Redirect to={currentUser ? "/dashboard" : "/login"} />
      </Route>
      
      <Route path="/dashboard"><ProtectedRoute component={Dashboard} /></Route>
      <Route path="/projects"><ProtectedRoute component={Projects} /></Route>
      <Route path="/tasks"><ProtectedRoute component={Tasks} /></Route>
      <Route path="/chat"><ProtectedRoute component={Chat} /></Route>
      <Route path="/slots"><ProtectedRoute component={Slots} /></Route>
      <Route path="/certificates"><ProtectedRoute component={Certificates} /></Route>
      <Route path="/files"><ProtectedRoute component={Files} /></Route>
      <Route path="/spreadsheet"><ProtectedRoute component={Spreadsheet} /></Route>
      <Route path="/meetings"><ProtectedRoute component={Meetings} /></Route>
      <Route path="/notifications"><ProtectedRoute component={Notifications} /></Route>
      <Route path="/analytics"><ProtectedRoute component={Analytics} /></Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppProvider>
          <WouterRouter base={import.meta.env.BASE_URL?.replace(/\/$/, "") || ""}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AppProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
