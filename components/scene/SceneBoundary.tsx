'use client';
import { Component, type ReactNode } from 'react';

// If the 3D renderer throws (no context, driver or shader failure), show the fallback instead of a broken page.
export class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode; onError?(): void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
