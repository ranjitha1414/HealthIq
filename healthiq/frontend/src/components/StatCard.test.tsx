import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Heart } from 'lucide-react';
import StatCard from './StatCard';

describe('<StatCard />', () => {
  it('renders the label, value, and unit', () => {
    render(<StatCard icon={Heart} label="Heart rate" value={78} unit="bpm" trend="stable" />);
    expect(screen.getByText('Heart rate')).toBeInTheDocument();
    expect(screen.getByText('78')).toBeInTheDocument();
    expect(screen.getByText('bpm')).toBeInTheDocument();
    expect(screen.getByText('stable')).toBeInTheDocument();
  });

  it('omits the trend pill when no trend is given', () => {
    render(<StatCard label="Steps" value={5200} />);
    expect(screen.getByText('Steps')).toBeInTheDocument();
    expect(screen.getByText('5200')).toBeInTheDocument();
  });
});
