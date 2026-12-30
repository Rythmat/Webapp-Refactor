import { Navigate } from 'react-router';
import { AuthRoutes } from '@/constants/routes';
import { AppContext } from '@/contexts/AppContext';
import { AuthPage } from '@/contexts/AuthContext';
import { AuthLayout } from '@/layouts/AuthLayout';
import { AuthCallbackPage } from './AuthCallbackPage';
import { SignInPage } from './SignInPage';
import { TeacherRegistrationPage } from './TeacherRegistrationPage';
import { SignUpForm } from './components/SignUpForm';
import { StudentSignUpForm } from './components/StudentSignUpForm';

export const authPages = () => {
  return {
    path: AuthRoutes.root.definition,
    element: (
      <AppContext>
        <AuthPage>
          <AuthLayout />
        </AuthPage>
      </AppContext>
    ),
    children: [
      {
        path: AuthRoutes.signIn.definition,
        element: <SignInPage />,
      },
      {
        path: AuthRoutes.signUp.definition,
        element: <SignUpForm />,
      },
      {
        path: AuthRoutes.callback.definition,
        element: <AuthCallbackPage />,
      },
      {
        // "I am a student", and the join links (Invite students, its QR
        // code) with `?code=`: a class code, then a username and password.
        path: AuthRoutes.signUpAsStudent.definition,
        element: <StudentSignUpForm />,
      },
      {
        path: AuthRoutes.signUpAsTeacher.definition,
        element: <TeacherRegistrationPage />,
      },
      {
        index: true,
        path: '*',
        element: <Navigate to={AuthRoutes.signIn()} />,
      },
    ],
  };
};
