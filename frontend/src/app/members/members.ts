import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Member, MemberService } from '../services/member.service';

@Component({
  selector: 'app-members',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './members.html',
  styleUrl: './members.css'
})
export class Members implements OnInit {
  showForm = false;
  searchText = '';
  isEditing = false;
  editingMemberId: number | null = null;
  loading = false;
  errorMessage = '';

  newMember = {
    name: '',
    email: '',
    phone: '',
    membershipId: ''
  };

  members: Member[] = [];

  constructor(private memberService: MemberService, private route: ActivatedRoute) {}

  ngOnInit(): void {
    if (this.route.snapshot.queryParamMap.get('action') === 'add') {
      this.showForm = true;
    }
    this.loadMembers();
  }

  get filteredMembers(): Member[] {
    const search = this.searchText.toLowerCase().trim();

    return this.members.filter(member =>
      member.name.toLowerCase().includes(search) ||
      member.email.toLowerCase().includes(search) ||
      member.phone.includes(search) ||
      member.membershipId.toLowerCase().includes(search)
    );
  }

  loadMembers(): void {
    this.loading = true;
    this.errorMessage = '';

    this.memberService.getMembers().subscribe({
      next: members => {
        this.members = members;
        this.loading = false;
      },
      error: error => {
        console.error('Error loading members:', error);
        this.errorMessage = 'Could not load members. Check that the backend is running.';
        this.loading = false;
      }
    });
  }

  validateMember(): boolean {
    if (
      !this.newMember.name.trim() ||
      !this.newMember.email.trim() ||
      !this.newMember.phone.trim() ||
      !this.newMember.membershipId.trim()
    ) {
      alert('Please fill in all fields.');
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.newMember.email.trim())) {
      alert('Please enter a valid email address.');
      return false;
    }

    return true;
  }

  addMember(): void {
    if (!this.validateMember()) return;

    const member: Member = {
      name: this.newMember.name.trim(),
      email: this.newMember.email.trim(),
      phone: this.newMember.phone.trim(),
      membershipId: this.newMember.membershipId.trim()
    };

    this.memberService.addMember(member).subscribe({
      next: () => {
        this.loadMembers();
        this.resetForm();
      },
      error: error => {
        console.error('Error adding member:', error);
        alert('Could not add member. Check whether the email or membership ID already exists.');
      }
    });
  }

  editMember(member: Member): void {
    if (member.id === undefined) return;

    this.isEditing = true;
    this.editingMemberId = member.id;

    this.newMember = {
      name: member.name,
      email: member.email,
      phone: member.phone,
      membershipId: member.membershipId
    };

    this.showForm = true;
  }

  updateMember(): void {
    if (!this.validateMember() || this.editingMemberId === null) return;

    const member: Member = {
      name: this.newMember.name.trim(),
      email: this.newMember.email.trim(),
      phone: this.newMember.phone.trim(),
      membershipId: this.newMember.membershipId.trim()
    };

    this.memberService.updateMember(this.editingMemberId, member).subscribe({
      next: () => {
        this.loadMembers();
        this.resetForm();
      },
      error: error => {
        console.error('Error updating member:', error);
        alert('Could not update member. Check whether the email or membership ID already exists.');
      }
    });
  }

  deleteMember(id: number | undefined): void {
    if (id === undefined) return;
    if (!confirm('Are you sure you want to delete this member?')) return;

    this.memberService.deleteMember(id).subscribe({
      next: () => this.loadMembers(),
      error: error => {
        console.error('Error deleting member:', error);
        alert('Could not delete member. The member may have an associated loan or reservation.');
      }
    });
  }

  resetForm(): void {
    this.newMember = {
      name: '',
      email: '',
      phone: '',
      membershipId: ''
    };

    this.isEditing = false;
    this.editingMemberId = null;
    this.showForm = false;
  }
}
