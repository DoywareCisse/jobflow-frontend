import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { distinctUntilChanged, map } from 'rxjs';

import { parseEmployeeRouteId } from '../../employee-route-id';

@Component({
  selector: 'app-employee-edit',
  imports: [RouterLink],
  templateUrl: './employee-edit.html',
  styleUrl: './employee-edit.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EmployeeEdit {
  private readonly route = inject(ActivatedRoute);

  readonly employeeId = toSignal(
    this.route.paramMap.pipe(
      map(params => parseEmployeeRouteId(params.get('id'))),
      distinctUntilChanged()
    ),
    { initialValue: null }
  );
}
