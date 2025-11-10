
import { Provider } from 'react-redux';
import { store } from './store';
import { Toaster } from 'react-hot-toast';
import NetworkGraph from './components/Graph/NetworkGraph';
import HobbySidebar from './components/Sidebar/HobbySidebar';
import UserManagement from './components/UserPanel/UserManagement';

function App() {
  return (
    <Provider store={store}>
      <div className="h-screen w-full flex bg-gray-100">
        {/* Left Sidebar - Hobbies */}
        <HobbySidebar />
        
        {/* Main Graph Area */}
        <div className="flex-1">
          <NetworkGraph />
        </div>
        
        {/* Right Sidebar - User Management */}
        <UserManagement />
      </div>
      
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
    </Provider>
  );
}

export default App;

