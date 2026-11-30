import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Menucomponent } from '../menucomponent/menucomponent';

@Component({
  selector: 'app-examresultscomponent',
  imports: [Menucomponent, RouterOutlet],
  templateUrl: './examresultscomponent.html',
  styleUrl: './examresultscomponent.css',
})
export class Examresultscomponent {}
