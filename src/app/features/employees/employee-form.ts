import {
  AbstractControl, NonNullableFormBuilder, ValidationErrors, ValidatorFn, Validators
} from '@angular/forms';

// This adapter is for the value-based validators used below.
function trimmedValidator(validator: ValidatorFn): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (typeof control.value !== 'string') {
      return validator(control);
    }
    return validator({ value: control.value.trim() } as AbstractControl);
  };
}

export function createEmployeeForm(fb: NonNullableFormBuilder) {
  return fb.group({
    firstName: ['', [
      trimmedValidator(Validators.required),
      trimmedValidator(Validators.minLength(2)),
      trimmedValidator(Validators.maxLength(255))
    ]],
    lastName: ['', [
      trimmedValidator(Validators.required),
      trimmedValidator(Validators.minLength(2)),
      trimmedValidator(Validators.maxLength(255))
    ]],
    phone: ['', [
      trimmedValidator(Validators.required),
      trimmedValidator(Validators.pattern(/^7\d{8}$/))
    ]],
    email: ['', [
      trimmedValidator(Validators.email),
      trimmedValidator(Validators.maxLength(255))
    ]],
    jobTitle: ['', [trimmedValidator(Validators.maxLength(255))]]
  });
}
