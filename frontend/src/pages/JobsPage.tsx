import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getJobs } from '../api';

export function JobsPage() {
  const { data: jobs, error } = useQuery({ queryKey: ['jobs'], queryFn: getJobs });

  if (error) return <p className="errors">{error.message}</p>;
  if (!jobs) return <p>Loading…</p>;

  return (
    <div>
      <div className="jobs-header">
        <h1>Jobs</h1>
      </div>
      <div className="jobs-table-wrap">
        <table>
          <thead>
            <tr><th>#</th><th>Customer</th><th>Material</th></tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>{job.id}</td>
                <td><Link to={`/jobs/${job.id}`}>{job.customerName}</Link></td>
                <td>{job.material}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
