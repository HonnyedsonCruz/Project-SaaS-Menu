using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;
using MenuFlowPro.API.Data;
using Microsoft.EntityFrameworkCore;

namespace MenuFlowPro.API.Services;

public class SlugService
{
    private readonly AppDbContext _context;

    public SlugService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<string> GenerateUniqueSlugAsync(string storeName)
    {
        var baseSlug = GenerateSlug(storeName);
        var slug = baseSlug;
        var counter = 2;

        while (await _context.Stores.AnyAsync(s => s.Slug == slug))
        {
            slug = $"{baseSlug}-{counter}";
            counter++;
        }

        return slug;
    }

    private static string GenerateSlug(string text)
    {
        text = text.ToLowerInvariant().Trim();

        var normalized = text.Normalize(NormalizationForm.FormD);
        var builder = new StringBuilder();

        foreach (var c in normalized)
        {
            var unicodeCategory = CharUnicodeInfo.GetUnicodeCategory(c);

            if (unicodeCategory != UnicodeCategory.NonSpacingMark)
            {
                builder.Append(c);
            }
        }

        var slug = builder.ToString().Normalize(NormalizationForm.FormC);

        slug = Regex.Replace(slug, @"[^a-z0-9\s-]", "");
        slug = Regex.Replace(slug, @"\s+", "-");
        slug = Regex.Replace(slug, @"-+", "-");

        return slug.Trim('-');
    }
}