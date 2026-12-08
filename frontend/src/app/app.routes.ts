import { Routes } from '@angular/router';
import { Dashboard } from './dashboard';
import { AuthForm } from './auth-form';
import { Assignments } from './assignments';
import { CreateAssignment } from './create-assignment';

export const routes: Routes = [
  { path: '', component: Dashboard, title: 'Dashboard | TrackIt' },
  { path: 'assignments', component: Assignments, title: 'All Assignments | TrackIt' },
  { path: 'assignments/new', component: CreateAssignment, title: 'Add Assignment | TrackIt' },
  { path: 'assignments/:id/edit', component: CreateAssignment, title: 'Edit Assignment | TrackIt' },
  { path: 'login', component: AuthForm, title: 'Login | TrackIt' },
  { path: 'register', component: AuthForm, title: 'Register | TrackIt', data: { registering: true } },
];
