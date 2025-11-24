import { Routes } from '@angular/router';
import { Maps } from './maps/maps/maps';
import { MapsShowWaypoint } from './maps/maps-show-waypoint/maps-show-waypoint';

export const routes: Routes = [
    { path: 'maps', component: Maps },
    { path: 'maps-waypoint', component: MapsShowWaypoint },
];
