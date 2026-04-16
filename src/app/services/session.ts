import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface AppState {
  id?:                 string;
  integration_name?:   string;
  module_name?:        string;
  auth_type?:          string;
  base_url?:           string;
  auth_config?:        Record<string, any>;
  credentials?:        Record<string, string>;
  endpoint_map?:       Record<string, string>;
  entities?:           string[];
  probe_results?:      Record<string, any>;
  confirmed_mappings?: Record<string, any[]>;
  generated_files?:    Record<string, string>;
  session_state?:      Record<string, any>;
  test_results?:       any;
  status?:             string;
}

@Injectable({ providedIn: 'root' })
export class SessionService {
  private _s$ = new BehaviorSubject<AppState>({});
  state$  = this._s$.asObservable();
  get state() { return this._s$.getValue(); }
  update(p: Partial<AppState>) { this._s$.next({ ...this.state, ...p }); }
  reset()  { this._s$.next({}); }
}
