import { Navigate, useLocation } from 'react-router-dom';
import {
  retiredOfficeHref,
  type RetiredOfficePage as RetiredPage,
} from './officeNav';

/**
 * A page the dashboard absorbed (owner, 2026-12-09): Classes, the Planner or
 * Review. Its old URL opens the Office at the section that replaced it, with
 * its query kept, so bookmarks and shared links still land where they meant.
 */
export const RetiredOfficePage = ({ page }: { page: RetiredPage }) => {
  const { search } = useLocation();
  return <Navigate to={retiredOfficeHref(page, search)} replace />;
};
