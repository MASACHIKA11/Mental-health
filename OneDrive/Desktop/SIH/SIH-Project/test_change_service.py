import unittest
import numpy as np
from change_service import compare_probabilities, normalized_mean_absolute_difference

class ChangeServiceTests(unittest.TestCase):
    def test_pixel_change_score(self):
        self.assertEqual(normalized_mean_absolute_difference(np.ones((2, 2)), np.ones((2, 2))), 0.0)
        self.assertGreater(normalized_mean_absolute_difference(np.ones((2, 2)), np.full((2, 2), 10)), 0.1)
    def test_probability_comparison(self):
        changes = compare_probabilities({"Forest": .2, "Arable": .7}, {"Forest": .5, "Arable": .4})
        self.assertEqual(changes[0]["label"], "Forest")
        self.assertAlmostEqual(changes[0]["delta"], .3)

if __name__ == "__main__": unittest.main()
