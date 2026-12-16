import { Tabs, router } from 'expo-router';
import { Home, Dumbbell, History, List, Settings } from '@tamagui/lucide-icons';
import { useTheme, Button } from 'tamagui';

export default function TabLayout() {
  const theme = useTheme();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#00D4AA',
        tabBarStyle: {
          backgroundColor: '#121212',
          borderTopColor: '#2D2D2D',
        },
        headerStyle: {
          backgroundColor: '#121212',
        },
        headerTintColor: '#fff',
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <Home color={color} />,
          headerRight: () => (
            <Button 
              size="$3" 
              bg="transparent" 
              icon={<Settings size={20} color="#A0A0A0" />} 
              onPress={() => router.push('/settings')} 
              mr="$2"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="exercises"
        options={{
          title: 'Exercises',
          tabBarIcon: ({ color }) => <Dumbbell color={color} />,
        }}
      />
      <Tabs.Screen
        name="templates"
        options={{
          title: 'Templates',
          tabBarIcon: ({ color }) => <List color={color} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: ({ color }) => <History color={color} />,
        }}
      />
    </Tabs>
  );
}
