import { Directive, ElementRef, HostListener } from '@angular/core';

@Directive({
  selector: '[appUppercase]'
})
export class UppercaseDirective {

  constructor(private el: ElementRef) {}

  @HostListener('input', ['$event'])
  onInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const start = input.selectionStart;
    const end = input.selectionEnd;

    // Transform to uppercase
    const upper = input.value.toUpperCase();

    // Set the input value
    input.value = upper;
    this.el.nativeElement.value = upper;

    // Maintain cursor
    input.setSelectionRange(start, end);

    // If you’re using ngModel, also dispatch the input event to update the model
    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
    nativeInputValueSetter?.call(input, upper);

    const event2 = new Event('input', { bubbles: true });
    input.dispatchEvent(event2);
  }
}
