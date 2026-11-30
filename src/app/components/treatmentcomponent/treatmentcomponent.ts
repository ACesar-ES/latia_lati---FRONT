import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Menucomponent } from '../menucomponent/menucomponent';

@Component({ selector: 'app-treatmentcomponent', imports: [Menucomponent, RouterOutlet], templateUrl: './treatmentcomponent.html', styleUrl: './treatmentcomponent.css' })
export class Treatmentcomponent {}
