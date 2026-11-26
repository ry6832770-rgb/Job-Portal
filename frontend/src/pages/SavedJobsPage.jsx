import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { savedJobService } from '../services/savedJobService';
import JobCard from '../components/JobCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function SavedJobsPage() {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSaved = async () => {
      try {
        const res = await savedJobService.getSavedJobs();
        setSavedJobs(res.savedJobs || []);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load saved jobs');
      } finally {
        setLoading(false);
      }
    };
    loadSaved();
  }, []);

  const handleRemove = async (job) => {
    try {
      await savedJobService.removeSavedJob(job._id);
      setSavedJobs((prev) => prev.filter((item) => item.jobId?._id !== job._id));
      toast.success('Removed from saved jobs');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove saved job');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Saved Jobs</h1>
          <p className="text-sm text-slate-500">Your bookmarked roles ready for review and application.</p>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading saved jobs..." />
      ) : savedJobs.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved jobs yet"
          description="Click the bookmark icon on any job listing to save it here for later."
          action={
            <Link to="/jobs" className="btn-primary">
              Discover Jobs
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {savedJobs.map((item) => (
            <div key={item._id} className="relative">
              <JobCard
                job={{ ...item.jobId, isSaved: true }}
                onToggleSave={handleRemove}
              />
              <button
                type="button"
                onClick={() => handleRemove(item.jobId)}
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove bookmark
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
