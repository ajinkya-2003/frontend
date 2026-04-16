import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

const BASE = 'http://localhost:3000/api';

export interface MappingRow {
  erp_field:  string;
  osp_field:  string | null;
  confidence: 'high' | 'medium' | 'low';
  notes:      string;
  transform?: string;
  accepted?:  boolean;
}

export interface ProbeResult {
  status:  number;
  success: boolean;
  count:   number;
  sample:  any[];
  url:     string;
  error:   string | null;
}

export interface TestResult {
  overall_status:                'pass' | 'warn' | 'fail';
  issues:                        { severity: string; file: string; message: string }[];
  buyer_deserialize_result?:     any;
  order_serialize_result?:       any;
  transaction_serialize_result?: any;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  private err = (e: HttpErrorResponse) =>
    throwError(() => e.error?.error || e.error?.errors?.join(', ') || e.message);

  // Sessions
  createSession(p: any): Observable<any>      { return this.http.post(`${BASE}/sessions`, p).pipe(catchError(this.err)); }
  getSession(id: string): Observable<any>     { return this.http.get(`${BASE}/sessions/${id}`).pipe(catchError(this.err)); }
  listSessions(): Observable<any>             { return this.http.get(`${BASE}/sessions`).pipe(catchError(this.err)); }
  probeEndpoints(id: string): Observable<any> { return this.http.post(`${BASE}/sessions/${id}/probe`, {}).pipe(catchError(this.err)); }
  refreshSample(id: string, entity: string): Observable<any> {
    return this.http.post(`${BASE}/sessions/${id}/refresh_sample`, { entity }).pipe(catchError(this.err));
  }
  detectEntities(id: string, raw: string): Observable<any> {
    return this.http.post(`${BASE}/sessions/${id}/detect_entities`, { raw_json_sample: raw }).pipe(catchError(this.err));
  }

  // Mappings
  getSchema(): Observable<any> { return this.http.get(`${BASE}/mappings/schema`).pipe(catchError(this.err)); }
  proposeMapping(sid: string, entity: string): Observable<any> {
    return this.http.post(`${BASE}/mappings`, { session_id: sid, entity }).pipe(catchError(this.err));
  }
  confirmMappings(sid: string, entity: string, mappings: MappingRow[], isLast = false): Observable<any> {
    return this.http.put(`${BASE}/mappings/${sid}`, { session_id: sid, entity, mappings, is_last_entity: isLast })
      .pipe(catchError(this.err));
  }

  // Code generation
  generateCode(sid: string): Observable<any> {
    return this.http.post(`${BASE}/codegen/generate`, { session_id: sid }).pipe(catchError(this.err));
  }
  regenerateFile(sid: string, filePath: string): Observable<any> {
    return this.http.post(`${BASE}/codegen/regenerate_file`, { session_id: sid, file_path: filePath })
      .pipe(catchError(this.err));
  }
  testIntegration(sid: string): Observable<any> {
    return this.http.post(`${BASE}/codegen/test_integration`, { session_id: sid }).pipe(catchError(this.err));
  }
  downloadUrl(sid: string): string { return `${BASE}/codegen/download?session_id=${sid}`; }
}
