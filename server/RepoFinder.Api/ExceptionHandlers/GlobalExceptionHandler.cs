using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using System.Net;

namespace RepoFinder.Api.ExceptionHandlers;

public class GlobalExceptionHandler : IExceptionHandler
{
    private readonly ILogger<GlobalExceptionHandler> _logger;

    public GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger)
    {
        _logger = logger;
    }

    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        _logger.LogError(exception, "An unhandled exception occurred.");

        var (statusCode, title) = exception switch
        {
            HttpRequestException { StatusCode: HttpStatusCode.TooManyRequests }
                => (429, "GitHub API rate limit exceeded."),

            HttpRequestException { StatusCode: HttpStatusCode.UnprocessableEntity }
                => (422, "GitHub could not process the search request."),

            HttpRequestException
                => (502, "External service unavailable."),

            OperationCanceledException
                when !httpContext.RequestAborted.IsCancellationRequested
                => (504, "External service request timed out."),

            _ => (500, "An unexpected error occurred.")
        };

        var problemDetails = new ProblemDetails
        {
            Status = statusCode,
            Title = title,
            Instance = httpContext.Request.Path
        };

        httpContext.Response.StatusCode = statusCode;

        await httpContext.Response.WriteAsJsonAsync(
            problemDetails, cancellationToken);

        return true;
    }
}