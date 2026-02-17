import { createBrowserRouter } from 'react-router';
import { MainLayout } from './layouts/MainLayout';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        lazy: async () => {
          const { ChartPage } = await import('@/features/chart/components/ChartPage');
          return { Component: ChartPage };
        },
      },
      {
        path: 'simulation',
        lazy: async () => {
          const { BacktestSimulationPage } = await import('@/features/backtest/components/BacktestSimulationPage');
          return { Component: BacktestSimulationPage };
        },
      },
    ],
  },
]);
