import { Injectable } from '@angular/core';
import { Router, CanActivate, CanActivateChild, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';


@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate, CanActivateChild {
    constructor(
        private router: Router,
    ) { }

    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
        const currentlocalStorage = sessionStorage.getItem('currentUser');
        const AccessToken = sessionStorage.getItem('AccessToken');
        let currentUser;
        if (currentlocalStorage) {
            currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
            if (currentUser && AccessToken) {
                if (state.url !== '/home' && state.url !== '/user/user-profile') {
                    const menuOption = currentUser.menuOptions.filter((x: any) => state.url.includes(x.targeturl));
                    if (menuOption.length > 0) {
                        return true;
                    } else {
                        this.router.navigate(['/home']);
                        return false;
                    }
                } else {
                    return true;
                }
            } else {
                this.router.navigate(['/home']);
                return false;
            }
        }
        // else{
        //     this.router.navigate(['/unauthorized']);
        //     return false;
        // }
        this.router.navigate(['/auth/login'], { queryParams: { returnUrl: state.url } });
        return false;
    }

    canActivateChild(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
        const currentUser = sessionStorage.getItem('AccessToken');
        if (currentUser) {
            if (state.url == "/users/grid") {
                if (sessionStorage.getItem('hasUserGridRight') == "true") {
                    return true;
                } else {
                    this.router.navigate(['/home']);
                    return false;
                }
            } else {
                return true;
            }
        }
        this.router.navigate(['/auth/login'], { queryParams: { returnUrl: state.url } });
        return false;
    }
}
