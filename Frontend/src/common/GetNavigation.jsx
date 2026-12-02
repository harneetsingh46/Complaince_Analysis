import DashboardIcon from '@mui/icons-material/Dashboard';
import CategoryIcon from '@mui/icons-material/Category';
import CorporateFareIcon from '@mui/icons-material/CorporateFare';
import AssessmentIcon from '@mui/icons-material/Assessment';
import GavelIcon from '@mui/icons-material/Gavel';
import HomeIcon from '@mui/icons-material/Home';
import LoginIcon from '@mui/icons-material/Login';
import AppRegistrationIcon from '@mui/icons-material/AppRegistration';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';

export const GetNavigation = (isAuthenticated, role) => {
    const isAdmin = role === 'admin';
    return [
        ...(isAuthenticated
            ? [
                { kind: 'header', title: 'Workspace' },
                { segment: 'dashboard', title: 'Dashboard', icon: <DashboardIcon /> },
                ...(isAdmin
                    ? [{ segment: 'frameworks', title: 'Frameworks', icon: <GavelIcon /> }]
                    : [{ segment: 'organization', title: 'Organizations', icon: <CorporateFareIcon /> }]),
                { segment: 'products', title: 'Products', icon: <CategoryIcon /> },
                { segment: 'reports', title: 'Reports', icon: <AssessmentIcon /> },
                { kind: 'divider' },
                { segment: 'sign-out', title: 'Sign out', icon: <ExitToAppIcon /> },
            ]
            : [
                { kind: 'header', title: 'Navigation' },
                { segment: '', title: 'Home', icon: <HomeIcon /> },
                { segment: 'signin', title: 'Sign in', icon: <LoginIcon /> },
                { segment: 'signup', title: 'Sign up', icon: <AppRegistrationIcon /> },
            ]),
    ];
};
