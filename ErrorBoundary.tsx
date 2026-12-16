import React, { Component } from 'react';
import { View, Text } from 'react-native';

export class ErrorBoundary extends Component<any, any> {
  state = { hasError: false, error: null as any };
  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }
  componentDidCatch(error: any, info: any) {
    console.log(error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, padding: 40, backgroundColor: 'red', justifyContent: 'center' }}>
          <Text style={{ color: 'white', fontSize: 20 }}>App Crashed!</Text>
          <Text style={{ color: 'white', marginTop: 10 }}>{this.state.error?.toString()}</Text>
          <Text style={{ color: 'white', marginTop: 10, fontSize: 10 }}>{this.state.error?.stack}</Text>
        </View>
      );
    }
    return this.props.children;
  }
}
