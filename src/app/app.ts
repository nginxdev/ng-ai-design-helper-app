import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common'; // Import CommonModule for @for or *ngFor if strictly scanning
import { TweetCardComponent } from './tweet-card/tweet-card';
import { HeaderComponent } from './header/header';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, TweetCardComponent, HeaderComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  posts: any[] = [];

  ngOnInit() {
    this.generatePosts();
  }

  generatePosts() {
    const names = ['Doggo Supreme', 'Bark Twain', 'Sir Wags-a-Lot', 'Captain Fluff', 'The Goodest Boy'];
    const handles = ['@doggosupreme', '@barktwain', '@sirwags', '@cptfluff', '@goodestboy'];
    const contents = [
      'Just chased a squirrel. It was intense. #squirrel #adventure',
      'Who wants to go for a walk? I DO! I DO! #walkies',
      'Bork bork bork. That is all.',
      'Found a stick. It is a good stick. Best stick ever. #sticklife',
      'Sleeping all day is hard work, but someone has to do it. #naptime'
    ];

    const profileImages = [
      'assets/stock_images/profile1.jpg',
      'assets/stock_images/profile2.jpg'
    ];

    // Post images: img1 to img5
    const postImages = [
      'assets/stock_images/img1.jpg',
      'assets/stock_images/img2.jpg',
      'assets/stock_images/img3.jpg',
      'assets/stock_images/img4.jpg',
      'assets/stock_images/img5.jpg'
    ];

    for (let i = 0; i < 5; i++) {
      // Randomly pick content
      const randomNameIndex = Math.floor(Math.random() * names.length);
      const randomContentIndex = Math.floor(Math.random() * contents.length);
      const randomProfileIndex = Math.floor(Math.random() * profileImages.length);
      const randomPostImageIndex = Math.floor(Math.random() * postImages.length);

      this.posts.push({
        displayName: names[randomNameIndex],
        handle: handles[randomNameIndex],
        content: contents[randomContentIndex],
        timestamp: `${Math.floor(Math.random() * 12) + 1}h`,
        profileImage: profileImages[randomProfileIndex],
        postImage: postImages[randomPostImageIndex]
      });
    }
  }
}
