import Candidate from '../model/candidate.model.js';
import redisClient from '../redis/client.js';

// Get election results
const getElectionResult = async (req, res) => {
  try {
    // Check if results are cached in Redis
    redisClient.get('electionResults', async (err, cachedData) => {
      if (err) {
        console.error('Redis Error:', err);
      }

      if (cachedData) {
        // If data found in cache, return cached data
        console.log('Election Results found in Redis cache');
        return res.status(200).json(JSON.parse(cachedData));
      } else {
        console.log('Data not found in Redis cache, fetching from MongoDB');

        try {
          // Get all candidates sorted by vote count in descending order
          const candidates = await Candidate.find().sort({ voteCount: -1 });
          
          // Determine if we have a winner
          const hasWinner = candidates.length > 0;
          
          // Format the results data
          const results = {
            totalCandidates: candidates.length,
            totalVotes: candidates.reduce((sum, candidate) => sum + candidate.voteCount, 0),
            winner: hasWinner ? {
              name: candidates[0].name,
              party: candidates[0].party,
              voteCount: candidates[0].voteCount
            } : null,
            allCandidates: candidates.map(candidate => ({
              name: candidate.name,
              party: candidate.party,
              voteCount: candidate.voteCount,
              votePercentage: hasWinner ? 
                ((candidate.voteCount / 
                  candidates.reduce((sum, c) => sum + c.voteCount, 0)) * 100).toFixed(2) : 0
            }))
          };

          // Cache the results in Redis for 30 seconds
          redisClient.set('electionResults', JSON.stringify(results));
          redisClient.expire('electionResults', 30);

          return res.status(200).json(results);
        } catch (error) {
          console.log('Problem fetching results:', error);
          return res.status(500).json({ error: 'Internal server error' });
        }
      }
    });
  } catch (error) {
    console.log('Problem:', error);
    return res.status(500).json({ error: 'Internal error' });
  }
};

export { getElectionResult };