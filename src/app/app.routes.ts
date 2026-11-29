import { Routes } from '@angular/router';
import { redirectSignedInAdmin, requireAdminSession } from './features/admin/auth/admin-route.guards';

export const routes: Routes = [
	{
		path: '',
		loadComponent: () => import('./features/website/website-layout.component').then((m) => m.WebsiteLayoutComponent),
		children: [
			{ path: '', pathMatch: 'full', title: 'Plataforma | Tu restaurante, más conectado', loadComponent: () => import('./features/website/home-page.component').then((m) => m.HomePageComponent) },
			{ path: 'privacidad', title: 'Tratamiento de datos | Plataforma', data: { document: 'privacy' }, loadComponent: () => import('./features/website/legal-page.component').then((m) => m.LegalPageComponent) },
			{ path: 'terminos', title: 'Términos de uso | Plataforma', data: { document: 'terms' }, loadComponent: () => import('./features/website/legal-page.component').then((m) => m.LegalPageComponent) },
			{ path: 'cookies', title: 'Cookies y tecnologías | Plataforma', data: { document: 'cookies' }, loadComponent: () => import('./features/website/legal-page.component').then((m) => m.LegalPageComponent) },
		],
	},
	{
		path: 'r/:slug',
		title: 'Carta del restaurante | Plataforma',
		loadComponent: () =>
			import('./features/public-order/public-order-page.component').then((page) => page.PublicOrderPageComponent),
	},
	{
		path: 'admin/login',
		title: 'Iniciar sesión | Plataforma',
		canActivate: [redirectSignedInAdmin],
		loadComponent: () =>
			import('./features/admin/auth/admin-login-page.component').then((page) => page.AdminLoginPageComponent),
	},
	{
		path: 'admin',
		title: 'Panel del restaurante | Plataforma',
		canActivate: [requireAdminSession],
		canActivateChild: [requireAdminSession],
		loadComponent: () =>
			import('./features/admin/layout/admin-layout.component').then((page) => page.AdminLayoutComponent),
		children: [
			{ path: '', pathMatch: 'full', redirectTo: 'menu' },
			{
				path: 'menu',
				loadComponent: () =>
					import('./features/restaurant-admin/restaurant-admin.page').then((page) => page.MenuManagementPage),
			},
			{
				path: 'pos',
				loadComponent: () =>
					import('./features/admin/pos/delivery-pos-page.component').then((page) => page.DeliveryPosPageComponent),
			},
			{
				path: 'couriers',
				loadComponent: () =>
					import('./features/admin/couriers/courier-management-page.component').then((page) => page.CourierManagementPageComponent),
			},
			{
				path: 'settings',
				loadComponent: () =>
					import('./features/admin/settings/restaurant-settings-page.component').then((page) => page.RestaurantSettingsPageComponent),
			},
			{ path: 'whatsapp', pathMatch: 'full', redirectTo: 'whatsapp/connection' },
			{
				path: 'whatsapp/connection',
				loadComponent: () =>
					import('./features/admin/whatsapp/whatsapp-connection-page.component').then((page) => page.WhatsAppConnectionPageComponent),
			},
			{
				path: 'whatsapp/messages',
				loadComponent: () =>
					import('./features/admin/whatsapp/whatsapp-messaging-settings-page.component').then((page) => page.WhatsAppMessagingSettingsPageComponent),
			},
			{
				path: 'reports',
				loadComponent: () =>
					import('./features/admin/reports/reports-page.component').then((page) => page.ReportsPageComponent),
			},
		],
	},
	{ path: '**', redirectTo: '' },
];

