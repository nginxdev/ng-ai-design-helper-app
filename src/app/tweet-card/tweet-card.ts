import { Component, Input, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-tweet-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tweet-card.html',
  styleUrl: './tweet-card.scss',
  encapsulation: ViewEncapsulation.Emulated // Explicitly set, though it's the default
})
export class TweetCardComponent {
  @Input() displayName: string = 'John Doe';
  @Input() handle: string = '@johndoe';
  @Input() content: string = 'This is a sample tweet content using the new high-security Angular app setup. #angular #security';
  @Input() timestamp: string = '2h';
  @Input() postImage?: string;

  // Placeholder image
  @Input() profileImage: string = 'https://via.placeholder.com/48';
}
